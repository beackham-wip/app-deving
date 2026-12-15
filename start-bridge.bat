@echo off
title Antigravity Premiere Pro Chat Bridge
echo ====================================================
echo   Antigravity Agent Chat Bridge for Premiere Pro
echo   Listening on http://127.0.0.1:47821
echo   Keep this window open while chatting in Premiere.
echo ====================================================
echo.
node "%~dp0server\bridge.js"
pause
