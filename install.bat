@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

set "NO_PAUSE=0"
if /I "%~1"=="--no-pause" set "NO_PAUSE=1"
if /I "%~1"=="--silent" set "NO_PAUSE=1"
if /I "%ANTIGRAVITY_NO_PAUSE%"=="1" set "NO_PAUSE=1"

echo ================================================================
echo   Antigravity Agent Chat for Premiere Pro — 1-Click Installer
echo   Auto-installs: Node.js, FFmpeg, Python, Whisper/VAD,
echo                  premiere-pro-mcp + MCPBridgeCEP + CEP Panel
echo ================================================================
echo.

echo [1/7] Checking Node.js...
where node >nul 2>&1
if errorlevel 1 (
    echo   - Node.js not found. Installing Node.js LTS via winget...
    winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    for /f "usebackq tokens=*" %%P in (`powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')"`) do set "PATH=%%P"
)
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is still not in PATH. Please restart this script after Node.js finishes installing.
    if "!NO_PAUSE!"=="0" pause
    exit /b 1
)
for /f "tokens=*" %%V in ('node -v') do echo   [OK] Node.js %%V

echo.
echo [2/7] Checking FFmpeg...
where ffmpeg >nul 2>&1
if errorlevel 1 (
    echo   - FFmpeg not found. Installing FFmpeg via winget...
    winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements
    for /f "usebackq tokens=*" %%P in (`powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')"`) do set "PATH=%%P"
)
where ffmpeg >nul 2>&1
if errorlevel 1 (
    echo   [WARN] FFmpeg not detected in current shell PATH yet. Re-open terminal if needed.
) else (
    echo   [OK] FFmpeg ready
)

echo.
echo [3/7] Checking Python and Local AI packages (numpy, faster-whisper)...
where python >nul 2>&1
if errorlevel 1 (
    echo   - Python not found. Installing Python 3.11 via winget...
    winget install -e --id Python.Python.3.11 --accept-package-agreements --accept-source-agreements
    for /f "usebackq tokens=*" %%P in (`powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')"`) do set "PATH=%%P"
)
where python >nul 2>&1
if errorlevel 1 (
    echo   [WARN] Python not detected in current shell PATH yet. Please re-run install.bat after restarting terminal.
) else (
    for /f "tokens=*" %%V in ('python --version') do echo   [OK] %%V
    echo   - Installing/updating Python packages: numpy, faster-whisper...
    python -m pip install --upgrade pip >nul 2>&1
    python -m pip install --upgrade numpy faster-whisper
)

echo.
echo [4/7] Installing premiere-pro-mcp + MCPBridgeCEP + mcp_config.json...
set "MCP_INDEX=%APPDATA%\npm\node_modules\premiere-pro-mcp\dist\index.js"
if not exist "%MCP_INDEX%" (
    echo   - Installing premiere-pro-mcp globally via npm...
    call npm install -g premiere-pro-mcp
) else (
    echo   [OK] premiere-pro-mcp already installed
)

if exist "%MCP_INDEX%" (
    echo   - Installing MCPBridgeCEP extension into Adobe Premiere Pro...
    node "%MCP_INDEX%" --install-cep >nul 2>&1
    set "MCP_CEP_SRC=%APPDATA%\npm\node_modules\premiere-pro-mcp\cep-plugin"
    set "MCP_CEP_DST=%APPDATA%\Adobe\CEP\extensions\MCPBridgeCEP"
    if not exist "%MCP_CEP_DST%" (
        if exist "%MCP_CEP_SRC%" (
            mkdir "%MCP_CEP_DST%" >nul 2>&1
            xcopy /E /I /Y /H "%MCP_CEP_SRC%\*" "%MCP_CEP_DST%\" >nul
        )
    )
    echo   - Configuring %USERPROFILE%\.gemini\config\mcp_config.json...
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
        "$nodeExe = (Get-Command node).Source;" ^
        "$mcpIdx = Join-Path $env:APPDATA 'npm\node_modules\premiere-pro-mcp\dist\index.js';" ^
        "$cfgDir = Join-Path $env:USERPROFILE '.gemini\config';" ^
        "if (-not (Test-Path $cfgDir)) { New-Item -ItemType Directory -Path $cfgDir -Force | Out-Null };" ^
        "$cfgPath = Join-Path $cfgDir 'mcp_config.json';" ^
        "$obj = @{ mcpServers = @{} };" ^
        "if (Test-Path $cfgPath) { try { $parsed = Get-Content $cfgPath -Raw | ConvertFrom-Json; if ($parsed.mcpServers) { foreach ($p in $parsed.mcpServers.PSObject.Properties) { $obj.mcpServers[$p.Name] = $p.Value } } } catch {} };" ^
        "$obj.mcpServers['premiere-pro'] = @{ command = $nodeExe; args = @($mcpIdx) };" ^
        "$obj | ConvertTo-Json -Depth 6 | Set-Content -Path $cfgPath -Encoding UTF8;" ^
        "Write-Host '   [OK] mcp_config.json updated at' $cfgPath"
) else (
    echo   [WARN] Could not find premiere-pro-mcp after npm install. Please run: npm install -g premiere-pro-mcp
)

echo.
echo [5/7] Enabling Adobe CEP PlayerDebugMode (CSXS.9 - CSXS.14)...
for %%V in (9 10 11 12 13 14) do (
    reg add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
)
echo   [OK] Adobe CEP Debug Mode enabled

echo.
echo [6/7] Deploying Antigravity Agent Chat Panel to Premiere Pro...
set "CEP_DEST=%APPDATA%\Adobe\CEP\extensions\com.antigravity.premiere.chat"
if not exist "%CEP_DEST%" mkdir "%CEP_DEST%"
xcopy /E /I /Y /H "%~dp0cep-panel\*" "%CEP_DEST%\" >nul
if errorlevel 1 (
    echo [ERROR] Failed to copy CEP panel files.
    if "!NO_PAUSE!"=="0" pause
    exit /b 1
)
echo   [OK] Deployed to %CEP_DEST%

echo.
echo [7/7] Creating Desktop Shortcut and Starting Bridge Server...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ws = New-Object -ComObject WScript.Shell;" ^
    "$lnk = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Antigravity Premiere Chat.lnk'));" ^
    "$lnk.TargetPath = '%~dp0start-bridge.bat';" ^
    "$lnk.WorkingDirectory = '%~dp0';" ^
    "$lnk.Description = 'Start Antigravity Agent Chat Bridge for Premiere Pro';" ^
    "$lnk.Save();"
echo   [OK] Desktop shortcut created: Antigravity Premiere Chat

powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -like '*bridge.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"
start "Antigravity Premiere Chat Bridge" cmd /c "\"%~dp0start-bridge.bat\""

echo.
echo ================================================================
echo   Installation Complete!
echo   1. Open Adobe Premiere Pro
echo   2. Menu: Window ^> Extensions ^> Antigravity Agent Chat
echo   (If Premiere Pro was already open, please restart it once)
echo ================================================================
echo.
if "!NO_PAUSE!"=="0" pause
exit /b 0
