# Genera el instalador de FreePresence 2.x (app de Rust con Tauri, sin Python).
# Requisitos: Rust (cargo) e Inno Setup 6. Conserva el AppId, el nombre FreePresence.exe y FreePresence-Setup-<versión>.exe
# del instalador anterior: así la 1.9.0 se actualiza sola con su botón de actualizar.
# Uso:  powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1
# (la versión de Python sigue en instalador\build_instalador_python.ps1)
# -ProbarAnioNuevo: instalador SOLO de prueba con el presence de Año Nuevo siempre activo (no publicar).
param([switch]$SinPruebas, [switch]$ProbarAnioNuevo)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$m = Select-String -Path "$root\rust\app\Cargo.toml" -Pattern '^version\s*=\s*"([^"]+)"'
if (-not $m) { throw 'No encuentro la versión en rust\app\Cargo.toml' }
$ver = $m.Matches[0].Groups[1].Value
Write-Host "Versión: $ver"

# Interfaz: se reconstruye el paquete (ui/index.html + app.bundle.*) desde ui/shared y ui/tabs (ver ui/MAPA.md)
python tools\build_ui.py
if ($LASTEXITCODE -ne 0) { throw 'No se pudo armar la interfaz (tools\build_ui.py)' }

if (-not $SinPruebas) {
  Write-Host 'Pruebas del núcleo...'
  Push-Location "$root\rust"
  cargo test -p fp_core --release -q
  $ok = ($LASTEXITCODE -eq 0)
  Pop-Location
  if (-not $ok) { throw 'Las pruebas fallaron' }
}

Write-Host 'Compilando la app (Rust)...'
Push-Location "$root\rust"
if ($ProbarAnioNuevo) { cargo build -p freepresence_app --release --features fp_core/probar_anio_nuevo } else { cargo build -p freepresence_app --release }
$ok = ($LASTEXITCODE -eq 0)
Pop-Location
if (-not $ok) { throw 'cargo build falló' }

$dist = "$root\build\dist\FreePresence"
Remove-Item "$root\build" -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory $dist -Force | Out-Null
Copy-Item "$root\rust\target\release\FreePresence.exe" "$dist\FreePresence.exe"
Copy-Item "$root\sonidos" "$dist\sonidos" -Recurse -ErrorAction SilentlyContinue

$iscc = @("$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe",
          "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
          "$env:ProgramFiles\Inno Setup 6\ISCC.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { throw 'Instala Inno Setup 6 (https://jrsoftware.org/isinfo.php)' }
Write-Host 'Inno Setup...'
& $iscc "/DAppVersion=$ver" "$root\instalador\FreePresence.iss"
if ($LASTEXITCODE -ne 0) { throw 'Inno Setup falló' }

$out = "$root\build\installer"
Copy-Item "$out\FreePresence-Setup-$ver.exe" "$out\FreePresence-Setup.exe" -Force
if ($ProbarAnioNuevo) {
  Move-Item "$out\FreePresence-Setup-$ver.exe" "$out\PRUEBA-AnioNuevo-no-publicar.exe" -Force
  Remove-Item "$out\FreePresence-Setup.exe"
}
Get-ChildItem $out -Filter *.exe | ForEach-Object {
  $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
  '{0}  {1:N1} MB  SHA256 {2}' -f $_.Name, ($_.Length/1MB), $h
}
