@echo off
echo Deploying cep-panel to Adobe CEP extensions...
powershell -NoProfile -Command "Copy-Item -Recurse -Force '%~dp0cep-panel\*' \"$env:APPDATA\Adobe\CEP\extensions\com.antigravity.premiere.chat\""
if %errorlevel% equ 0 (
  echo Deployed successfully! Close and reopen "Antigravity Agent Chat" panel in Premiere Pro.
) else (
  echo Deploy failed!
)
pause
