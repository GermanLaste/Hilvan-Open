@echo off
setlocal DisableDelayedExpansion
pushd "%~dp0" || exit /b 1
start "Hilvan" /min "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; try { Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path $PWD 'fuente\Carpeta.cs'))); [HilvanCarpeta]::Abrir($PWD.Path) } catch { Add-Type -AssemblyName System.Windows.Forms; [Windows.Forms.MessageBox]::Show('No se pudo iniciar Hilvan. Extrae el ZIP completo o usa el acceso HTML. '+$_.Exception.Message,'Hilvan') }"
popd
