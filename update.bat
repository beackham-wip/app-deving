@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"

set "NO_PAUSE=0"
if /I "%~1"=="--no-pause" set "NO_PAUSE=1"
if /I "%~1"=="--silent" set "NO_PAUSE=1"
if /I "%ANTIGRAVITY_NO_PAUSE%"=="1" set "NO_PAUSE=1"

echo ========================================================
echo   Antigravity Agent Chat (Premiere Pro) — 1-Click Update
echo ========================================================
echo.

echo [1/5] Stopping old Bridge Server (bridge.js only)...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -like '*bridge.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"

echo [2/5] Fetching latest version from GitHub...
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
        if "!NO_PAUSE!"=="0" pause
        exit /b 1
    )
)

echo [3/5] Deploying CEP Panel to Adobe Premiere Pro...
set "CEP_DEST=%APPDATA%\Adobe\CEP\extensions\com.antigravity.premiere.chat"
if not exist "%CEP_DEST%" mkdir "%CEP_DEST%"
xcopy /E /I /Y /H "%~dp0cep-panel\*" "%CEP_DEST%\" >nul
if errorlevel 1 (
    echo [ERROR] Failed to copy CEP panel files.
    if "!NO_PAUSE!"=="0" pause
    exit /b 1
)

echo [4/5] Checking premiere-pro-mcp + MCPBridgeCEP + mcp_config.json...
set "MCP_INDEX=%APPDATA%\npm\node_modules\premiere-pro-mcp\dist\index.js"
if not exist "%MCP_INDEX%" (
    echo   - premiere-pro-mcp not found. Installing globally via npm...
    call npm install -g premiere-pro-mcp
) else (
    echo   [OK] premiere-pro-mcp already installed
)
if exist "%MCP_INDEX%" (
    set "MCP_CEP_SRC=%APPDATA%\npm\node_modules\premiere-pro-mcp\cep-plugin"
    set "MCP_CEP_DST=%APPDATA%\Adobe\CEP\extensions\MCPBridgeCEP"
    if not exist "%MCP_CEP_DST%" (
        echo   - Installing MCPBridgeCEP into Adobe Premiere Pro...
        node "%MCP_INDEX%" --install-cep >nul 2>&1
        if not exist "%MCP_CEP_DST%" (
            if exist "%MCP_CEP_SRC%" (
                mkdir "%MCP_CEP_DST%" >nul 2>&1
                xcopy /E /I /Y /H "%MCP_CEP_SRC%\*" "%MCP_CEP_DST%\" >nul
            )
        )
    )
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
        "$nodeExe = (Get-Command node).Source;" ^
        "$mcpIdx = Join-Path $env:APPDATA 'npm\node_modules\premiere-pro-mcp\dist\index.js';" ^
        "$cfgDir = Join-Path $env:USERPROFILE '.gemini\config';" ^
        "if (-not (Test-Path $cfgDir)) { New-Item -ItemType Directory -Path $cfgDir -Force | Out-Null };" ^
        "$cfgPath = Join-Path $cfgDir 'mcp_config.json';" ^
        "$obj = @{ mcpServers = @{} };" ^
        "if (Test-Path $cfgPath) { try { $parsed = Get-Content $cfgPath -Raw | ConvertFrom-Json; if ($parsed.mcpServers) { foreach ($p in $parsed.mcpServers.PSObject.Properties) { $obj.mcpServers[$p.Name] = $p.Value } } } catch {} };" ^
        "$obj.mcpServers['premiere-pro'] = @{ command = $nodeExe; args = @($mcpIdx) };" ^
        "$obj | ConvertTo-Json -Depth 6 | Set-Content -Path $cfgPath -Encoding UTF8;"
    echo   [OK] MCP Bridge ^& mcp_config.json ready
)

echo [5/5] Starting updated Bridge Server...
start "Antigravity Premiere Chat Bridge" cmd /c "\"%~dp0start-bridge.bat\""

echo.
echo ========================================================
echo   Update Complete!
echo   In Premiere Pro: Close & Reopen the Panel
echo   (Menu: Window ^> Extensions ^> Antigravity Agent Chat)
echo ========================================================
echo.
if "!NO_PAUSE!"=="0" pause
exit /b 0
