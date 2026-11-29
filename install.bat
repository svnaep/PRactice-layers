@echo off
setlocal enabledelayedexpansion

echo ============================================
echo   PRactice Layers - After Effects Installer
echo ============================================
echo.

set "EXT_NAME=PRactice-layers"
set "SRC_DIR=%~dp0"
set "DEST_DIR=%APPDATA%\Adobe\CEP\extensions\%EXT_NAME%"

echo [1/3] Enabling Adobe CEP PlayerDebugMode...
for %%v in (9 10 11 12) do (
    reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
)

echo [2/3] Installing extension to "%DEST_DIR%"...
if exist "%DEST_DIR%" (
    rmdir /s /q "%DEST_DIR%"
)
mkdir "%DEST_DIR%" >nul 2>&1

xcopy "%SRC_DIR%CSXS" "%DEST_DIR%\CSXS\" /E /I /Y >nul
xcopy "%SRC_DIR%css" "%DEST_DIR%\css\" /E /I /Y >nul
xcopy "%SRC_DIR%js" "%DEST_DIR%\js\" /E /I /Y >nul
xcopy "%SRC_DIR%jsx" "%DEST_DIR%\jsx\" /E /I /Y >nul
copy /Y "%SRC_DIR%index.html" "%DEST_DIR%\index.html" >nul

echo [3/3] Done!
echo.
echo Restart After Effects and open:
echo   Window ^> Extensions ^> PRactice Layers
echo.
pause
