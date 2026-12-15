@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo   Antigravity Agent Chat (Premiere Pro) — 1-Click Update
echo ========================================================
echo.

echo [1/4] Stopping old Bridge Server (bridge.js only)...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -like '*bridge.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"

echo [2/4] Fetching latest version from GitHub...
if exist ".git" (
    git pull origin main
    if errorlevel 1 (
        echo [WARN] git pull failed, trying ZIP download fallback...
        goto :ZIP_UPDATE
    )
) else (
    :ZIP_UPDATE
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
        "$zip = Join-Path $env:TEMP 'premiere-pro-agent-chat-main.zip';" ^
        "$ext = Join-Path $env:TEMP 'premiere-pro-agent-chat-extract';" ^
        "if (Test-Path $ext) { Remove-Item $ext -Recurse -Force };" ^
        "Invoke-WebRequest -Uri 'https://github.com/beackham-wip/premiere-pro-agent-chat/archive/refs/heads/main.zip' -OutFile $zip;" ^
        "Expand-Archive -Path $zip -DestinationPath $ext -Force;" ^
        "$src = Join-Path $ext 'premiere-pro-agent-chat-main';" ^
        "Copy-Item -Path (Join-Path $src '*') -Destination '%CD%' -Recurse -Force;" ^
        "Remove-Item $zip -Force -ErrorAction SilentlyContinue;" ^
        "Remove-Item $ext -Recurse -Force -ErrorAction SilentlyContinue;"
    if errorlevel 1 (
        echo [ERROR] Download failed. Please check your internet connection.
        pause
        exit /b 1
    )
)

echo [3/4] Deploying CEP Panel to Adobe Premiere Pro...
set "CEP_DEST=%APPDATA%\Adobe\CEP\extensions\com.antigravity.premiere.chat"
if not exist "%CEP_DEST%" mkdir "%CEP_DEST%"
xcopy /E /I /Y /H "%~dp0cep-panel\*" "%CEP_DEST%\" >nul
if errorlevel 1 (
    echo [ERROR] Failed to copy CEP panel files.
    pause
    exit /b 1
)

echo [4/4] Starting updated Bridge Server...
start "Antigravity Premiere Chat Bridge" cmd /c "\"%~dp0start-bridge.bat\""

echo.
echo ========================================================
echo   Update Complete!
echo   In Premiere Pro: Close & Reopen the Panel
echo   (Menu: Window ^> Extensions ^> Antigravity Agent Chat)
echo ========================================================
echo.
pause
