@echo off
title Pokedex JG - Iniciar
echo ==============================================
echo   Pokedex JG - Juan Gualdron
echo   Levantando backend (:4000) y frontend (:5173)
echo ==============================================
echo.
cd /d "%~dp0"
timeout /t 2 /nobreak >nul
start "" cmd /k "title Pokedex JG - Servidor && npm run dev"
echo.
echo Abriendo la Pokedex en Google Chrome...
timeout /t 6 /nobreak >nul
start "" chrome "http://localhost:5173"
echo.
echo Si no se abrio Chrome, escribe http://localhost:5173 en tu navegador.
echo Cierra la ventana "Pokedex JG - Servidor" cuando termines la demo.
echo.
pause