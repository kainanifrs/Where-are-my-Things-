@echo off
setlocal

echo ========================================
echo   Where are my Things - Backend
echo ========================================
echo.
echo Procurando uma versao compativel do Java...
echo.

REM Localiza o JDK mais recente, desde que seja a versao 25 ou superior
for /f "usebackq delims=" %%J in (`powershell -NoProfile -Command "$base = 'C:\Program Files\Java'; $items = Get-ChildItem -LiteralPath $base -Directory -Filter 'jdk-*' -ErrorAction SilentlyContinue; $valid = foreach ($item in $items) { $v = $item.Name -replace '^jdk-', ''; if ($v -notmatch '\.') { $v += '.0' }; try { $ver = [version]$v; if ($ver -ge [version]'25.0') { [pscustomobject]@{Path=$item.FullName; Version=$ver} } } catch {} }; $valid | Sort-Object Version -Descending | Select-Object -First 1 -ExpandProperty Path"`) do set "JAVA_HOME=%%J"

if not defined JAVA_HOME (
    echo ERRO: Nenhuma versao compativel do Java foi encontrada!
    echo.
    echo Instale o JDK 25 ou superior em:
    echo C:\Program Files\Java
    echo.
    pause
    exit /b 1
)

set "PATH=%JAVA_HOME%\bin;%PATH%"

echo Java encontrado:
echo %JAVA_HOME%
echo.
"%JAVA_HOME%\bin\java.exe" -version

echo.
echo Iniciando o backend...
echo.

call "%~dp0mvnw.cmd" spring-boot:run

echo.
echo Backend encerrado.
pause
