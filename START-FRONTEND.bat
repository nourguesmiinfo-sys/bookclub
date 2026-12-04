@echo off
cd /d "%~dp0bookclub-frontend"
if not exist node_modules npm install
npm run dev
pause
