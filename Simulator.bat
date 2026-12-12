@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22+ from https://nodejs.org/ & pause & exit /b 1)
node simulator\server.cjs
pause
