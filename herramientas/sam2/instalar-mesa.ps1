# SPDX-License-Identifier: MPL-2.0
# Instala solo la ventana de Windows. El entorno de inferencia se prepara por separado.
$ErrorActionPreference = 'Stop'
$base = Join-Path $env:LOCALAPPDATA 'Hilvan\SAM2'
$mesa = Join-Path $base 'mesa'
$version = '1.0.4402.50'
$archivo = Join-Path $base "WebView2-$version.zip"
$sdk = Join-Path $base "WebView2-$version"
$python = Join-Path $base 'venv\Scripts\python.exe'
if (!(Test-Path -LiteralPath $python) -or !(Test-Path -LiteralPath "$base\sam2.1_hiera_tiny.pt")) {
 throw 'Prepará primero el entorno y los pesos de SAM 2.1 Tiny. Consultá docs/sam2.md.'
}
if (!(Test-Path -LiteralPath $archivo)) {
 Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $archivo
}
if ((Get-FileHash -LiteralPath $archivo -Algorithm SHA256).Hash -ne 'CE932A5FC2E49A050839434EEC3D31F8FF0B7CB8E2FFCC79CB541B256F4B1F2B') {
 throw 'El SDK de WebView2 no corresponde a la versión comprobada.'
}
Expand-Archive -LiteralPath $archivo -DestinationPath $sdk -Force
New-Item -Type Directory -Path $mesa -Force | Out-Null
foreach ($dll in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll') {
 Copy-Item -LiteralPath "$sdk\lib\net462\$dll" -Destination $mesa -Force
}
Copy-Item -LiteralPath "$sdk\runtimes\win-x64\native\WebView2Loader.dll" -Destination $mesa -Force
$cc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $cc /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ "/out:$mesa\HilvanSAM2.exe" "/r:$mesa\Microsoft.Web.WebView2.Core.dll" "/r:$mesa\Microsoft.Web.WebView2.WinForms.dll" "$PSScriptRoot\Mesa.cs"
if ($LASTEXITCODE) { throw 'Error al compilar la ventana de Hilván.' }
Copy-Item -LiteralPath "$PSScriptRoot\segmentar.py","$PSScriptRoot\en_memoria.py" -Destination $mesa -Force
Write-Output 'Listo. Usá Abrir Hilvan con SAM 2.cmd.'
