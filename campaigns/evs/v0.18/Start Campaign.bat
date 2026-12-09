@echo off
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel%==0 (
  py -3 play.py
) else (
  where python >nul 2>&1
  if errorlevel 1 (
    echo Python 3.10 or newer is required. Download it from https://www.python.org/downloads/
    pause
    exit /b 1
  )
  python play.py
)
if errorlevel 1 pause
