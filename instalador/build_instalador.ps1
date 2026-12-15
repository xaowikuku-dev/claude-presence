# Genera el instalador de Claude Presence.
# Requisitos: Python 3.11+, `pip install -r requirements-dev.txt` e Inno Setup 6.
# Uso:  powershell -ExecutionPolicy Bypass -File instalador\build_instalador.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$m = Select-String -Path "$root\app.py" -Pattern '^APP_VERSION\s*=\s*"([^"]+)"'
if (-not $m) { throw 'No encuentro APP_VERSION en app.py' }
$ver = $m.Matches[0].Groups[1].Value
Write-Host "Versión: $ver"

Write-Host 'Pruebas...'
python -m pytest -q tests
if ($LASTEXITCODE -ne 0) { throw 'Las pruebas fallaron' }

Remove-Item "$root\build" -Recurse -Force -ErrorAction SilentlyContinue
Write-Host 'PyInstaller...'
python -m PyInstaller --noconfirm --clean --windowed --name ClaudePresence `
  --icon "$root\icono\icono.ico" `
  --add-data "$root\ui;ui" --add-data "$root\icono;icono" `
  --distpath "$root\build\dist" --workpath "$root\build\work" --specpath "$root\build" `
  --hidden-import pystray._win32 --collect-submodules winsdk `
  --exclude-module tkinter --exclude-module matplotlib --exclude-module numpy `
  "$root\app.py"
if ($LASTEXITCODE -ne 0) { throw 'PyInstaller falló' }

$iscc = @("$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe",
          "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
          "$env:ProgramFiles\Inno Setup 6\ISCC.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { throw 'Instala Inno Setup 6 (https://jrsoftware.org/isinfo.php)' }
Write-Host 'Inno Setup...'
& $iscc "/DAppVersion=$ver" "$root\instalador\ClaudePresence.iss"
if ($LASTEXITCODE -ne 0) { throw 'Inno Setup falló' }

$out = "$root\build\installer"
Copy-Item "$out\ClaudePresence-Setup-$ver.exe" "$out\ClaudePresence-Setup.exe" -Force
Get-ChildItem $out -Filter *.exe | ForEach-Object {
  $h = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
  '{0}  {1:N1} MB  SHA256 {2}' -f $_.Name, ($_.Length/1MB), $h
}
