@echo off
setlocal DisableDelayedExpansion
set "mesa=%LOCALAPPDATA%\Hilvan\SAM2\mesa\HilvanSAM2.exe"
if exist "%mesa%" (
  start "" "%mesa%" "%~dp0."
) else if exist "%~dp0Hilvan.html" (
  start "" "%~dp0Hilvan.html"
) else (
  start "" "%~dp0fuente\plantilla.html"
)
