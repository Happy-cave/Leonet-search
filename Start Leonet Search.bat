@echo off
rem Serves Leonet Search on http://localhost:8780 and opens it in your browser.
rem Double-click "Stop Leonet Search.bat" to stop the server.
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Leonet Search needs Python 3 to serve the page locally.
  echo Get it from https://www.python.org/downloads/ and tick "Add python.exe to PATH".
  pause
  exit /b 1
)
netstat -ano | findstr /r /c:"127.0.0.1:8780 .*LISTENING" >nul
if %errorlevel%==0 (
  echo Leonet Search is already running.
) else (
  start "Leonet Search server" /min python -m http.server 8780 --bind 127.0.0.1
  timeout /t 1 /nobreak >nul
)
start "" "http://localhost:8780/"
