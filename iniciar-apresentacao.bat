@echo off
REM ============================================================
REM  Lanche da Madruga - inicia tudo para a apresentacao
REM  Funciona SEM depender do Wi-Fi (usa a conexao USB virtual do emulador)
REM ============================================================
setlocal
cd /d "%~dp0"
title Lanche da Madruga - Inicializador

set "SDK=%LOCALAPPDATA%\Android\Sdk"
set "ADB=%SDK%\platform-tools\adb.exe"
set "EMU=%SDK%\emulator\emulator.exe"

echo.
echo [1/4] Verificando dependencias...
if not exist "backend\node_modules" (
  echo      Instalando dependencias do servidor...
  pushd backend & call npm install & popd
)
if not exist "mobile\node_modules" (
  echo      Instalando dependencias do app ^(pode demorar alguns minutos^)...
  pushd mobile & call npm install & popd
)

echo [2/4] Iniciando o servidor (API) em outra janela...
start "API - Lanche da Madruga" /D "%~dp0backend" cmd /k npm start

echo [3/4] Verificando o emulador Android...
tasklist /FI "IMAGENAME eq qemu-system-x86_64.exe" | find /I "qemu" >nul
if not errorlevel 1 (
  echo      Emulador ja esta aberto.
  goto :esperar
)
if not exist "%EMU%" goto :sem_emulador
for /f "delims=" %%A in ('"%EMU%" -list-avds') do (
  set "AVD=%%A"
  goto :abrir_emulador
)

:sem_emulador
echo      Nao encontrei o emulador. Abra pelo Android Studio ^(Device Manager^) e aperte uma tecla.
pause >nul
goto :esperar

:abrir_emulador
echo      Abrindo o emulador %AVD%...
start "Emulador" "%EMU%" -avd %AVD%

:esperar
if not exist "%ADB%" goto :iniciar_app
echo      Aguardando o Android terminar de ligar...
"%ADB%" wait-for-device

:boot
"%ADB%" shell getprop sys.boot_completed 2>nul | find "1" >nul
if errorlevel 1 (
  timeout /t 3 /nobreak >nul
  goto :boot
)
REM Liga as portas do emulador direto no PC (nao passa pela rede/Wi-Fi)
"%ADB%" reverse tcp:8081 tcp:8081 >nul 2>&1
"%ADB%" reverse tcp:3333 tcp:3333 >nul 2>&1

:iniciar_app
echo [4/4] Iniciando o app no emulador (modo local, sem Wi-Fi)...
start "App - Lanche da Madruga" /D "%~dp0mobile" cmd /k npx expo start --localhost --offline --android

echo.
echo Pronto! Deixe as janelas "API" e "App" abertas durante a apresentacao.
echo Admin: usuario admin / senha admin123 (ou a definida em backend\.env)
echo.
pause
