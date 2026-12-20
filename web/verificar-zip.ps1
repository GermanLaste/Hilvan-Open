# Compara la entrada local y los archivos de la mesa sin extraer ni ejecutar el ZIP.
param([Parameter(Mandatory)][string]$Archivo)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$template=Get-Content -LiteralPath (Join-Path $root 'fuente/plantilla.html') -Raw -Encoding UTF8
$scripts=[regex]::Matches(($template -split '<!-- Fuentes locales -->')[1],'<script src="([\w-]+\.js)"></script>')
if($scripts[-1].Groups[1].Value -ne 'inicio.js'){throw 'Revisá la lista de módulos de la mesa.'}
$files=@('Abrir Hilván.html','fuente/plantilla.html','fuente/mesa.css') + @(
 foreach($scriptTag in $scripts){'fuente/'+$scriptTag.Groups[1].Value}
)
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Archivo).Path)
try{
 $starts=@($zip.Entries | Where-Object {$_.FullName -cmatch '^([^/]+/)?Abrir Hilván\.html$'})
 if($starts.Count -ne 1){throw 'Se esperaba un ZIP de fuentes con una entrada Abrir Hilván.html.'}
 $prefix=$starts[0].FullName -creplace 'Abrir Hilván\.html$',''
 $missing=@()
 $changed=@()
 foreach($file in $files){
  $entries=@($zip.Entries | Where-Object {$_.FullName -ceq ($prefix+$file)})
  if(!$entries.Count){$missing+=$file;continue}
  if($entries.Count -ne 1 -or $entries[0].Length -gt 16MB){throw "Entrada inesperada en $file"}
  $reader=[IO.StreamReader]::new($entries[0].Open())
  try{$archived=$reader.ReadToEnd()}finally{$reader.Dispose()}
  $local=[IO.File]::ReadAllText((Join-Path $root $file))
  if(!$archived.Replace("`r`n","`n").Equals($local.Replace("`r`n","`n"))){$changed+=$file}
 }
 if($missing){Write-Warning ('Faltan '+($missing -join ', '))}
 if($changed){Write-Warning ('Difieren '+($changed -join ', '))}
 if($missing -or $changed){throw 'La mesa del ZIP difiere de las fuentes locales. Verificá las funciones anunciadas.'}
 Write-Output "OK · $($files.Count) archivos de la mesa coinciden con la copia local."
}finally{$zip.Dispose()}
