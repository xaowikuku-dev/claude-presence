# Genera el instalador de FreePresence.
# Requisitos: Python 3.11+, `pip install -r requirements-dev.txt` e Inno Setup 6.
# Uso:  powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1
# -SinPruebas: no corre las pruebas (publicar.ps1 ya las corrió antes).
param([switch]$SinPruebas)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$m = Select-String -Path "$root\app.py" -Pattern '^APP_VERSION\s*=\s*"([^"]+)"'
if (-not $m) { throw 'No encuentro APP_VERSION en app.py' }
$ver = $m.Matches[0].Groups[1].Value
Write-Host "Versión: $ver"

# Interfaz: se reconstruye el paquete (ui/index.html + app.bundle.*) desde ui/shared y ui/tabs (ver ui/MAPA.md)
python tools\build_ui.py
if ($LASTEXITCODE -ne 0) { throw 'No se pudo armar la interfaz (tools\build_ui.py)' }

# Versión en los enlaces de la interfaz: así WebView2 no usa el CSS/JS viejo de su caché tras actualizar
$idx = "$root\ui\index.html"
$html = [IO.File]::ReadAllText($idx)
$html = [regex]::Replace($html, '\?v=[0-9.]+"', "?v=$ver`"")
[IO.File]::WriteAllText($idx, $html, (New-Object Text.UTF8Encoding $false))

if (-not $SinPruebas) {
  Write-Host 'Pruebas...'
  python -m pytest -q tests
  if ($LASTEXITCODE -ne 0) { throw 'Las pruebas fallaron' }
}

# Módulo Rust (freepresence_core): se compila e instala para que PyInstaller lo meta en la app.
# Si falta Rust o maturin no se corta: el instalador sale igual y la app usa su código Python.
$rustOk = $false
if ((Get-Command cargo -ErrorAction SilentlyContinue) -and ((python -m maturin --version 2>$null) -ne $null) -and $LASTEXITCODE -eq 0) {
  Write-Host 'Rust (freepresence_core)...'
  Push-Location "$root\rust"
  python -m maturin build --release
  $okBuild = ($LASTEXITCODE -eq 0)
  Pop-Location
  if ($okBuild) {
    $whl = Get-ChildItem "$root\rust\target\wheels\*.whl" | Sort-Object LastWriteTime | Select-Object -Last 1
    python -m pip install -q --force-reinstall $whl.FullName
    $rustOk = ($LASTEXITCODE -eq 0)
  }
}
if (-not $rustOk) { Write-Warning 'Sin módulo Rust: el instalador usará solo Python (instala Rust y maturin para incluirlo).' }
$rustArg = @(); if ($rustOk) { $rustArg = @('--hidden-import', 'freepresence_core') }

Remove-Item "$root\build" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host 'PyInstaller...'
python -m PyInstaller --noconfirm --clean --windowed --name FreePresence `
  --icon "$root\icono\icono.ico" `
  --add-data "$root\ui\index.html;ui" --add-data "$root\ui\app.bundle.css;ui" --add-data "$root\ui\app.bundle.js;ui" `
  --add-data "$root\ui\blank.html;ui" --add-data "$root\ui\img;ui\img" --add-data "$root\icono;icono" --add-data "$root\sonidos;sonidos" `
  --distpath "$root\build\dist" --workpath "$root\build\work" --specpath "$root\build" `
  --hidden-import pystray._win32 --collect-submodules winsdk @rustArg `
  --exclude-module tkinter --exclude-module matplotlib --exclude-module numpy `
  "$root\app.py"
if ($LASTEXITCODE -ne 0) { throw 'PyInstaller falló' }

$iscc = @("$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe",
          "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
          "$env:ProgramFiles\Inno Setup 6\ISCC.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { throw 'Instala Inno Setup 6 (https://jrsoftware.org/isinfo.php)' }
Write-Host 'Inno Setup...'
& $iscc "/DAppVersion=$ver" "$root\instalador\FreePresence.iss"
if ($LASTEXITCODE -ne 0) { throw 'Inno Setup falló' }

$out = "$root\build\installer"
Copy-Item "$out\FreePresence-Setup-$ver.exe" "$out\FreePresence-Setup.exe" -Force
Get-ChildItem $out -Filter *.exe | ForEach-Object {
  $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
  '{0}  {1:N1} MB  SHA256 {2}' -f $_.Name, ($_.Length/1MB), $h
}
