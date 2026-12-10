@echo off
setlocal
title Where are my Things - Frontend

echo ========================================
echo   Where are my Things - Frontend
echo ========================================
echo.

echo Verificando Node.js...
where node >nul 2>&1

if errorlevel 1 (
    echo ERRO: Node.js nao foi encontrado!
    echo.
    echo Instale o Node.js LTS em:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo Node.js encontrado:
node --version
echo.

echo Verificando npm...
where npm.cmd >nul 2>&1

if errorlevel 1 (
    echo ERRO: npm nao foi encontrado!
    echo.
    pause
    exit /b 1
)

call npm.cmd --version
echo.

echo Acessando a pasta do frontend...
cd /d "%~dp0frontend"

if not exist "package.json" (
    echo ERRO: arquivo package.json nao encontrado!
    echo Verifique a pasta frontend.
    echo.
    pause
    exit /b 1
)

echo.
echo Instalando ou verificando dependencias...
echo.

call npm.cmd install

if errorlevel 1 (
    echo.
    echo ERRO ao instalar as dependencias!
    echo.
    pause
    exit /b 1
)

echo.
echo Iniciando o frontend...
echo.

call npm.cmd run dev -- --open

echo.
echo Frontend encerrado.
pause
