@echo off
echo Cleaning up...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Starting dev server...
npm run dev
