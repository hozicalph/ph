@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Can cai Node.js de chay may chu. Ban van co the mo index.html truc tiep.
  pause
  exit /b 1
)
echo NN - Mo dia chi Preview server ben duoi trong trinh duyet.
node preview.cjs
pause
