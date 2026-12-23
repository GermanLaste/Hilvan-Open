param([switch]$Empaquetar,[switch]$Serie)
$ErrorActionPreference='Stop'
$src=$PSScriptRoot
$dir=Split-Path $src
$root=Split-Path $dir
$t=Join-Path $env:TEMP ('hilvan-qa-'+[guid]::NewGuid().ToString('N'))
[IO.Directory]::CreateDirectory($t) | Out-Null
Write-Output "Pruebas locales en $t"
$reportPath=Join-Path $root '01_INVESTIGACION\INFORME.html'
if(Test-Path -LiteralPath $reportPath -PathType Leaf){
 $report=Get-Content -LiteralPath $reportPath -Encoding utf8 -Raw
 $photos=@([regex]::Matches($report,'<img src="(data:image/webp[^"]+)"') | ForEach-Object {$_.Groups[1].Value})
 if($photos.Count -ne 3){throw 'Faltan las tres fotos del informe local'}
}else{
 # Permite compilar un clon limpio sin distribuir el informe ni sus fotos.
 Add-Type -AssemblyName System.Drawing
 $photos=@(foreach($i in 0..2){
  $bitmap=[Drawing.Bitmap]::new(360,420)
  $g=[Drawing.Graphics]::FromImage($bitmap)
  $buf=[IO.MemoryStream]::new()
  try{
   $g.SmoothingMode='AntiAlias'
   $g.Clear([Drawing.Color]::WhiteSmoke)
   $w=@(83,96,114)[$i]
   $y=@(355,365,321)[$i]
   $s=@(174,142,199)[$i]
   $side=@([Drawing.Point]::new(144,56),[Drawing.Point]::new(180-$w,77),[Drawing.Point]::new(12,$s-23),[Drawing.Point]::new(180-$w-11,$s),[Drawing.Point]::new(180-$w,139),[Drawing.Point]::new(180-$w+@(15,3,0)[$i],248),[Drawing.Point]::new(180-$w,$y))
   $pts=$side+@([Drawing.Point]::new(180,$y+@(2,12,2)[$i]))
   foreach($j in 6..0){$pts+=[Drawing.Point]::new(360-$side[$j].X,$side[$j].Y)}
   $g.FillPolygon([Drawing.Brushes]::DarkSlateGray,[Drawing.Point[]]$pts)
   $depth=@(23,70,23)[$i]
   $g.FillEllipse([Drawing.Brushes]::WhiteSmoke,144,56-$depth/2,72,$depth)
   if($i -eq 2){$g.DrawArc([Drawing.Pens]::PaleTurquoise,66,100,228,45,0,180)}
   $bitmap.Save($buf,[Drawing.Imaging.ImageFormat]::Png)
   'data:image/png;base64,'+[Convert]::ToBase64String($buf.ToArray())
  }finally{$g.Dispose();$bitmap.Dispose();$buf.Dispose()}
 })
}
$html=Get-Content -LiteralPath "$src\plantilla.html" -Encoding utf8 -Raw
# La copia autónoma puede viajar sola. Incluir únicamente los tres archivos de la extensión.
$extension=@('manifest.json','borrador.js','mesa.js')
New-Item -ItemType Directory -Path "$t/borrador" | Out-Null
foreach($file in $extension){Copy-Item -LiteralPath "$dir/borrador/$file" -Destination "$t/borrador"}
Compress-Archive -LiteralPath "$t/borrador" -DestinationPath "$t/extension.zip"
$zip=[Convert]::ToBase64String([IO.File]::ReadAllBytes("$t/extension.zip"))
$html=$html -replace '<li id="productFolder">.*?</li>',('<li><a download="Hilvan-extension.zip" href="data:application/zip;base64,'+$zip+'">Descargá la extensión (ZIP)</a> y extraé la carpeta <b>borrador</b> en un lugar permanente.</li>')
foreach($hoja in 'tipografia.css','mesa.css'){
 $estilos=Get-Content -LiteralPath (Join-Path $src $hoja) -Encoding utf8 -Raw
 $html=$html.Replace(('<link rel="stylesheet" href="'+$hoja+'">'),"<style>$estilos</style>")
}
$html=$html.Replace("style-src 'self' 'unsafe-inline'","style-src 'unsafe-inline'")
$inicio=$html.IndexOf('<!-- Fuentes locales -->')
if($inicio -lt 0){throw 'Falta la entrada local de Hilván'}
# Una sola lista de fuentes para el iniciador local y la versión autónoma.
$archivos=@([regex]::Matches($html.Substring($inicio),'<script src="([\w-]+\.js)"></script>') | ForEach-Object {$_.Groups[1].Value})
if($archivos.Count -lt 2 -or $archivos[0] -ne 'motor.js' -or $archivos[-1] -ne 'inicio.js' -or ($archivos | Sort-Object -Unique).Count -ne $archivos.Count){throw 'Lista de fuentes incompleta o repetida'}
$js=($archivos | ForEach-Object {Get-Content -LiteralPath (Join-Path $src $_) -Encoding utf8 -Raw}) -join [Environment]::NewLine
$html=$html.Substring(0,$inicio).Replace("script-src 'self' 'unsafe-inline'","script-src 'unsafe-inline'")+'<script>'

$final=$html+[Environment]::NewLine+'const photos='+(ConvertTo-Json -InputObject $photos -Compress)+';'+[Environment]::NewLine+$js+[Environment]::NewLine+'</script></html>'
[IO.File]::WriteAllText("$t\Hilvan.html",$final,[Text.UTF8Encoding]::new($false))
$cc='C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $cc /nologo /optimize+ /target:winexe /platform:anycpu /reference:System.Web.Extensions.dll "/resource:$t\Hilvan.html,app" "/resource:$src\lectura.txt,lectura" "/out:$t\Hilvan-Nube.exe" "$src\Conector.cs" "$src\Retoque.cs"
if($LASTEXITCODE){throw 'Error al compilar'}
& $cc /nologo /target:exe /reference:System.Web.Extensions.dll "/reference:$t\Hilvan-Nube.exe" "/out:$t\test.exe" "$src\test.cs"
if($LASTEXITCODE){throw 'Error al compilar pruebas'}
& "$t\test.exe" "$t"
if($LASTEXITCODE){throw 'Prueba de conector'}
$OutputEncoding=[Text.UTF8Encoding]::new($false)
node "$src/test-recorte.js"
if($LASTEXITCODE){throw 'Prueba de recorte plano'}
Get-Content "$src/test-borrador.js" -Raw -Encoding UTF8 | node - "$dir/borrador"
if($LASTEXITCODE){throw 'Prueba del borrador de ChatGPT'}
# Cada mesa sólo lee su HTML. Recuperar los informes en orden y exigir
# cuatro salidas correctas antes de actualizar el HTML o preparar una entrega.
$mesas=[ordered]@{'Hilvan.html'='';'resultado.html'='nube';'propias.html'='propias';'dxf.html'='dxfs'}
$probarMesa={
 param($src,$archivo,$modo,$enParalelo=$false)
 $ErrorActionPreference='Stop'
 if($enParalelo){[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)}
 $opciones=@()
 if($modo){$opciones+=$modo}
 node "$src\test.js" $archivo @opciones
 if($LASTEXITCODE -ne 0){throw "Falló la prueba de $archivo"}
}
$trabajos=@()
try{
 foreach($nombre in $mesas.Keys){
  $argumentos=@($src,(Join-Path $t $nombre),$mesas[$nombre])
  if($Serie -or [Environment]::ProcessorCount -lt 4){
   & $probarMesa @argumentos
  }else{
   $trabajos+=Start-Job -ScriptBlock $probarMesa -ArgumentList ($argumentos+@($true))
  }
 }
 foreach($trabajo in $trabajos){
  Receive-Job -Job $trabajo -Wait -ErrorAction Stop
  if($trabajo.State -ne 'Completed'){throw 'No se completaron las pruebas de mesa'}
 }
}finally{
 foreach($trabajo in $trabajos){Remove-Job -Job $trabajo -Force}
}
if(-not $Empaquetar){
 Copy-Item -LiteralPath "$t\Hilvan.html" -Destination $dir -Force
 Write-Output 'OK. Pruebas completas y HTML local actualizado sin empaquetar.'
 return
}
Copy-Item -LiteralPath "$dir\LEEME.txt" -Destination $t
$launcher='Abrir Hilvan con moldes.cmd'
Copy-Item -LiteralPath (Join-Path $dir $launcher) -Destination $t
New-Item -ItemType Directory -Path "$t\fuente" |Out-Null
Copy-Item -LiteralPath "$src\Carpeta.cs" -Destination "$t\fuente"
$names=@('Hilvan.html','Hilvan-Nube.exe','LEEME.txt',$launcher,'fuente','borrador')
Compress-Archive -LiteralPath @($names | ForEach-Object {Join-Path $t $_}) -DestinationPath "$t\Hilvan-Windows.zip"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$package=[IO.Compression.ZipFile]::Open("$t\Hilvan-Windows.zip",[IO.Compression.ZipArchiveMode]::Update)
try{[void]$package.CreateEntry('Agregar moldes/')}finally{$package.Dispose()}
Expand-Archive -LiteralPath "$t\Hilvan-Windows.zip" -DestinationPath "$t\copia"
if(!(Test-Path -LiteralPath "$t\copia\Agregar moldes" -PathType Container) -or (Get-ChildItem -Force -LiteralPath "$t\copia\Agregar moldes")){throw 'Revisar carpeta vacía del ZIP'}
foreach($f in @('Hilvan.html','Hilvan-Nube.exe','LEEME.txt',$launcher,'fuente\Carpeta.cs','borrador\manifest.json','borrador\mesa.js','borrador\borrador.js')){
 if((Get-FileHash -LiteralPath "$t\$f").Hash -ne (Get-FileHash -LiteralPath "$t\copia\$f").Hash){throw 'Revisar ZIP'}
}
foreach($f in @('Hilvan.html','Hilvan-Nube.exe','Hilvan-Windows.zip')){Copy-Item -LiteralPath "$t\$f" -Destination $dir -Force}
Write-Output 'OK. Paquete verificado.'
