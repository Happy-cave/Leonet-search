@echo off
rem Stops the local Leonet Search server gracefully (Ctrl+C, then force only if needed).
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\stop-server.ps1" -Port 8780
timeout /t 2 /nobreak >nul
