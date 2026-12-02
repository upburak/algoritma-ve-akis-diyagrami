param([switch]$TestBuild)
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$compiler= Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
if (!(Test-Path -LiteralPath $compiler)) {
    $compiler= Join-Path $env:WINDIR 'Microsoft.NET/Framework/v4.0.30319/csc.exe'
}
$build=Join-Path $root 'work/windows-build'
New-Item -ItemType Directory -Force $build | Out-Null
$icons=Join-Path $build 'app.ico'
$png=[IO.File]::ReadAllBytes((Join-Path $root 'src/pwa/icon-192.png'))
$bytes=New-Object byte[] (22+$png.Length)
[byte[]]$header=0,0,1,0,1,0,192,192,0,0,1,0,32,0
[Array]::Copy($header,$bytes,$header.Length)
[Array]::Copy([BitConverter]::GetBytes($png.Length),0,$bytes,14,4)
$bytes[18]=22
[Array]::Copy($png,0,$bytes,22,$png.Length)
[IO.File]::WriteAllBytes($icons,$bytes)

$launcher=Join-Path $build 'Algoritma-ve-Akis.exe'
$mode=if($TestBuild){'/target:exe';'/define:TEST'}else{'/target:winexe'}
function Invoke-Compiler([string[]]$CompilerArgs) {
    $response=Join-Path $build 'compile.rsp'
    $CompilerArgs | Set-Content -LiteralPath $response -Encoding utf8
    & $compiler "@$response"
}
$common=@('/nologo','/optimize+','/platform:anycpu') + $mode + @('/win32icon:"'+$icons+'"')
Invoke-Compiler ($common + @('/out:"'+$launcher+'"', '"'+(Join-Path $root 'src/windows/Launcher.cs')+'"'))
if($LASTEXITCODE){throw 'Launcher build failed.'}

$files='index.html','manifest.webmanifest','sw.js','icon-192.png','icon-512.png','icon-maskable-512.png','KURULUM.md'
$resources=@(('/resource:"'+$launcher+'",Algoritma-ve-Akis.exe'))
foreach($file in $files){
    $path=Join-Path $root "outputs/pwa/$file"
    $resources+=' /resource:"'.TrimStart()+$path+'",'+$file
}
foreach($notice in 'LICENSE','THIRD_PARTY_NOTICES.txt'){
    $resources+=('/resource:"'+(Join-Path $root $notice)+'",'+$notice)
}
$examples=Join-Path $root 'outputs/Algoritma-ve-Akis-100-Baslangic-Ornegi.zip'
$resources+=('/resource:"'+$examples+'",examples.zip')
if($TestBuild){
    $installer=Join-Path $build 'Kurulum-Test.exe'
    $manifest='/nowin32manifest'
}else{
    $installer=Join-Path $root 'outputs/Algoritma-ve-Akis-Kur.exe'
    $manifest='/win32manifest:'+(Join-Path $root 'src/windows/installer.manifest')
}
$manifestArg=if($TestBuild){$manifest}else{'/win32manifest:"'+(Join-Path $root 'src/windows/installer.manifest')+'"'}
Invoke-Compiler ($common + @('/reference:System.IO.Compression.dll', $manifestArg, ('/out:"'+$installer+'"')) + $resources + @('"'+(Join-Path $root 'src/windows/Installer.cs')+'"'))
if($LASTEXITCODE){throw 'Installer build failed.'}
Get-Item -LiteralPath $installer | Select-Object Name,Length
