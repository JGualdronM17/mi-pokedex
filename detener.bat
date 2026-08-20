@echo off
title Pokedex JG - Detener
echo Deteniendo los servidores de la Pokedex JG...
echo.
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :4000 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>&1
echo.
echo Servidores detenidos. Ya puedes cerrar esta ventana.
echo.
pause