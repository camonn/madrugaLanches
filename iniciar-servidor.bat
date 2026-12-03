@echo off
REM Inicia so o servidor (use junto com o APK instalado no emulador ou celular)
cd /d "%~dp0backend"
title API - Lanche da Madruga
if not exist "node_modules" call npm install
npm start
