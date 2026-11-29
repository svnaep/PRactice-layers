@echo off
setlocal

set "EXT_NAME=PRactice-layers"
set "DEST_DIR=%APPDATA%\Adobe\CEP\extensions\%EXT_NAME%"

echo Removing PRactice Layers from "%DEST_DIR%"...
if exist "%DEST_DIR%" (
    rmdir /s /q "%DEST_DIR%"
    echo Uninstalled successfully.
) else (
    echo Extension is not currently installed.
)
echo.
pause
