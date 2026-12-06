from __future__ import annotations

import gzip
import hashlib
import json
import math
import re
from datetime import date
from pathlib import Path
import pandas as pd

# Paths relative to project root
ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT_DIR / "raw_data"
OUT_DIR = ROOT_DIR / "public" / "data"

DRUGS_FILE = RAW_DIR / "drug list.xlsx"
DRUGS_SHEET = "Sheet1 (2)"
COSM_FILE = RAW_DIR / "pharma_cosm_pricing.xlsx"
COSM_SHEET = "pharma_cosm_pricing"

REQUIRED_DRUG_COLS = {
    "item_code",
    "name_ar",
    "name_en",
    "pack_price",
    "units_per_pack",
    "الشكل",
    "التصنيف",
    "المادة الفعالة",
    "الشركة",
}
REQUIRED_COSM_COLS = {"code", "name", "public_price"}

# Translate remaining English dosage forms to clean Arabic
FORM_AR_MAP = {
    "syringe": "سرنجة",
    "vaginal douche": "غسول مهبلي",
    "mouth wash": "غسول فم",
    "pen": "قلم",
    "serum": "سيروم",
    "film": "أفلام فموية",
    "nasal drops": "قطرة للأنف",
    "oil": "زيت",
    "mouth drops": "نقط للفم",
    "conditioner": "بلسم",
    "eye ointment": "مرهم للعين",
    "hair oil": "زيت شعر",
    "facial wash": "غسول وجه",
    "lozenges": "أقراص استحلاب",
    "patches": "لاصقة",
    "paint": "دهان",
}

# Infer default unit name from Arabic dosage form when units_per_pack > 1
UNIT_BY_FORM = {
    "أقراص": "شريط",
    "كبسولات": "شريط",
    "لبوس": "شريط",
    "أقراص استحلاب": "شريط",
    "أفلام فموية": "شريط",
    "أمبول": "أمبول",
    "فيال": "فيال",
    "أكياس": "كيس",
    "سرنجة": "سرنجة",
    "قلم": "قلم",
    "لاصقة": "لاصقة",
}

ARABIC_DIACRITICS_RE = re.compile(r"[\u064B-\u065F\u0670\u0640]")
JUNK_COMPANY_RE = re.compile(r"^[+-]?\d+(?:\.\d+)?%$|^[-_—\.]+$")


def norm_ar(text: str) -> str:
    if not isinstance(text, str):
        return ""
    s = ARABIC_DIACRITICS_RE.sub("", text)
    s = s.strip().lower()
    s = re.sub(r"[أإآ]", "ا", s)
    s = s.replace("ة", "ه").replace("ى", "ي")
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def clean_str(val) -> str:
    if val is None or pd.isna(val):
        return ""
    return re.sub(r"\s+", " ", str(val)).strip()


def clean_code(val) -> str:
    if val is None or pd.isna(val):
        return ""
    if isinstance(val, (int, float)) and not isinstance(val, bool):
        if not math.isfinite(val):
            return ""
        return str(int(val)) if float(val).is_integer() else str(val).strip()
    s = clean_str(val)
    if re.fullmatch(r"\d+\.0+", s):
        return s.split(".")[0]
    return s


def clean_price(val) -> int | float | None:
    if val is None or pd.isna(val):
        return None
    try:
        p = float(val)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(p) or p <= 0:
        return None
    p = round(p, 2)
    return int(p) if p.is_integer() else p


def clean_units(val) -> int:
    if val is None or pd.isna(val):
        return 1
    try:
        u = float(val)
    except (TypeError, ValueError):
        return 1
    if not math.isfinite(u) or u < 1:
        return 1
    return int(round(u))


def clean_company(val) -> str:
    comp = clean_str(val)
    if not comp or JUNK_COMPANY_RE.match(comp):
        return ""
    return comp


def load_excel_safe(path: Path, sheet: str, required_cols: set[str]) -> pd.DataFrame:
    if not path.exists():
        raise FileNotFoundError(f"Input file not found: {path}")
    df = pd.read_excel(path, sheet_name=sheet)
    missing = required_cols - set(df.columns)
    if missing:
        raise ValueError(
            f"Missing required columns in {path.name} [{sheet}]: {sorted(missing)}"
        )
    return df


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    drugs_df = load_excel_safe(DRUGS_FILE, DRUGS_SHEET, REQUIRED_DRUG_COLS)
    cosm_df = load_excel_safe(COSM_FILE, COSM_SHEET, REQUIRED_COSM_COLS)

    # Coerce numeric columns safely to prevent TypeError on string artifacts
    drugs_df["pack_price"] = pd.to_numeric(drugs_df["pack_price"], errors="coerce")
    cosm_df["public_price"] = pd.to_numeric(cosm_df["public_price"], errors="coerce")

    # 1. Process legal priced drugs
    drugs_valid = drugs_df[
        drugs_df["pack_price"].notna()
        & (drugs_df["pack_price"] > 0)
        & (~drugs_df["name_en"].fillna("").astype(str).str.contains("illegal", case=False, regex=False))
    ]

    items: list[dict] = []
    seen_ids: set[str] = set()
    seen_drug_names: set[str] = set()
    seen_exact_drugs: set[tuple[str, int | float]] = set()
    skipped_dup_drugs = 0
    cleaned_junk_companies = 0

    for row in drugs_valid.to_dict(orient="records"):
        na = clean_str(row["name_ar"])
        ne = clean_str(row["name_en"])
        if not na and not ne:
            continue

        price = clean_price(row["pack_price"])
        if price is None:
            continue

        raw_code = clean_code(row["item_code"])
        if not raw_code:
            continue
        item_id = f"D{raw_code}"
        if item_id in seen_ids:
            continue

        # Deduplicate exact drug duplicates (same English name + same price)
        if ne:
            exact_key = (ne.lower(), price)
            if exact_key in seen_exact_drugs:
                skipped_dup_drugs += 1
                continue
            seen_exact_drugs.add(exact_key)

        seen_ids.add(item_id)
        if na:
            seen_drug_names.add(norm_ar(na))

        raw_form = clean_str(row["الشكل"])
        form_ar = FORM_AR_MAP.get(raw_form.lower(), raw_form)
        units = clean_units(row["units_per_pack"])
        unit_name = UNIT_BY_FORM.get(form_ar, "قطعة") if units > 1 else "عبوة"

        item: dict = {
            "i": item_id,
            "na": na,
            "p": price,
            "u": units,
            "un": unit_name,
            "t": 0,  # 0 = medicine
            "g": clean_str(row["التصنيف"]) or "تصنيفات أخرى",
        }
        if ne:
            item["ne"] = ne
        ai = clean_str(row["المادة الفعالة"])
        if ai:
            item["a"] = ai
        if form_ar:
            item["f"] = form_ar

        raw_comp = clean_str(row["الشركة"])
        comp = clean_company(raw_comp)
        if raw_comp and not comp:
            cleaned_junk_companies += 1
        if comp:
            item["c"] = comp

        items.append(item)

    drugs_count = len(items)

    # 2. Process cosmetics (ONLY public_price; strip all wholesale/cost/discount fields)
    cosm_valid = cosm_df[
        cosm_df["public_price"].notna() & (cosm_df["public_price"] > 0)
    ].copy()
    cosm_valid["norm_name"] = cosm_valid["name"].astype(str).map(norm_ar)
    cosm_valid = cosm_valid[cosm_valid["norm_name"] != ""]
    cosm_valid = cosm_valid.drop_duplicates(subset=["norm_name"], keep="first")
    cosm_valid = cosm_valid[~cosm_valid["norm_name"].isin(seen_drug_names)]

    for row in cosm_valid.to_dict(orient="records"):
        na = clean_str(row["name"])
        price = clean_price(row["public_price"])
        raw_code = clean_code(row["code"])
        if not na or price is None or not raw_code:
            continue
        item_id = f"C{raw_code}"
        if item_id in seen_ids:
            continue
        seen_ids.add(item_id)

        items.append(
            {
                "i": item_id,
                "na": na,
                "p": price,
                "u": 1,
                "un": "عبوة",
                "t": 1,  # 1 = cosmetics/supply
                "g": "العناية والتجميل",
            }
        )

    cosm_count = len(items) - drugs_count

    # Strict JSON output (blocks NaN/Infinity that break browser JSON.parse)
    raw_json = json.dumps(
        items, ensure_ascii=False, separators=(",", ":"), allow_nan=False
    ).encode("utf-8")

    # Content-hashed version guarantees CDN cache busting even on same-day rebuilds
    content_hash = hashlib.sha256(raw_json).hexdigest()[:8]
    version = f"{date.today().strftime('%Y.%m.%d')}-{content_hash}"
    catalog_filename = f"catalog-{version}.json"
    catalog_path = OUT_DIR / catalog_filename

    # Write new catalog first, then delete obsolete files
    catalog_path.write_bytes(raw_json)
    for old_file in OUT_DIR.glob("catalog-*.json"):
        if old_file.name != catalog_filename:
            old_file.unlink()

    manifest = {
        "version": version,
        "updatedAt": date.today().isoformat(),
        "totalCount": len(items),
        "drugsCount": drugs_count,
        "cosmeticsCount": cosm_count,
        "sha256": content_hash,
        "file": f"/data/{catalog_filename}",
    }
    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2, allow_nan=False),
        encoding="utf-8",
    )

    gz_kb = len(gzip.compress(raw_json, compresslevel=9)) / 1024
    print(f"Done! {catalog_filename}")
    print(
        f"Drugs: {drugs_count:,} (deduped {skipped_dup_drugs}) | "
        f"Cosmetics: {cosm_count:,} | Total: {len(items):,}"
    )
    print(f"Cleaned junk company entries: {cleaned_junk_companies}")
    print(f"Raw: {len(raw_json) / (1024 * 1024):.2f} MB | Gzip: {gz_kb:.0f} KB")


if __name__ == "__main__":
    main()