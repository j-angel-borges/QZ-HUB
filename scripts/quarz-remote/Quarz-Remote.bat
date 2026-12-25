@echo off
chcp 65001 >nul
title QUARZ REMOTE v1.0 - Puente PC y TV
color 0E
echo ========================================================
echo    QUARZ REMOTE v1.0 - SERVIDOR PUENTE PC + ANDROID TV
echo ========================================================
echo.
where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] No se encontro Python instalado en esta PC.
    echo Descargalo gratis en https://www.python.org/downloads/
    pause
    exit /b 1
)
python "%~dp0quarz_remote_server.py"
echo.
pause
