@echo off
setlocal
pushd "%~dp0"

title Pharmacy Price Calculator - Production Server

echo ========================================================
echo   Pharmacy Price Calculator - Production Launcher
echo ========================================================
echo.

REM Verify dependencies exist
if not exist "node_modules" (
  echo [INFO] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

REM Check whether .next\BUILD_ID is missing OR package-lock.json is newer than .next\BUILD_ID
set "NEEDS_BUILD=0"
if not exist ".next\BUILD_ID" (
  echo [INFO] Production build not found. Building now...
  set "NEEDS_BUILD=1"
) else (
  node -e "const fs=require('fs');const b=fs.statSync('.next/BUILD_ID').mtimeMs;const p=fs.existsSync('package-lock.json')?fs.statSync('package-lock.json').mtimeMs:0;process.exit(p>b?1:0);"
  if errorlevel 1 (
    echo [INFO] package-lock.json updated since last build. Rebuilding...
    set "NEEDS_BUILD=1"
  ) else (
    echo [INFO] Existing production build is up to date. Skipping build.
  )
)

if "%NEEDS_BUILD%"=="1" (
  call npm run build
  if errorlevel 1 (
    echo.
    echo [ERROR] Production build failed! Check your environment variables or build logs.
    pause
    exit /b 1
  )
)

echo.
echo [INFO] Starting production server on http://localhost:3000 ...
echo [INFO] Browser will open automatically once server is listening.
echo [INFO] Press Ctrl+C in this window to stop the server.
echo.

REM Background readiness watcher opens default browser once port 3000 responds
start /b "" node -e "const http=require('http'),{exec}=require('child_process');let attempts=0;const timer=setInterval(()=>{if(++attempts>60)return clearInterval(timer);const req=http.get('http://127.0.0.1:3000/',(res)=>{res.resume();clearInterval(timer);exec('cmd /c start http://localhost:3000');});req.on('error',()=>{});req.setTimeout(1000,()=>req.destroy());},500);"

call npm run start

popd
endlocal
