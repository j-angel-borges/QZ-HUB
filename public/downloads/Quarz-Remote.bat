@echo off
title QUARZ REMOTE v1.0 - Puente PC & TV
color 0E
echo ========================================================
echo    QUARZ REMOTE v1.0 - SERVIDOR PUENTE PC ^& ANDROID TV
echo ========================================================
echo.
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] No se encontro Python instalado en esta PC.
    echo Descargalo gratis en https://www.python.org/downloads/
    echo (Marca la casilla "Add Python to PATH" al instalar).
    pause
    exit /b 1
)
python "%~dp0quarz_remote_server.py"
pause
