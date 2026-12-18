# Publica una versión nueva de FreePresence con un solo comando.
# Hace lo mismo que se hizo a mano en la v1.5.0 y la v1.5.1:
#   pruebas -> APP_VERSION + historial de la página -> instalador -> commit "Versión X: ..." en main
#   -> tag vX + push -> release "FreePresence X" (notas "- " ES / "+ " EN, 3 instaladores)
#   -> desplegar la página (Cloudflare) -> actualizar la carpeta de respaldo ClaudePresence_Traspaso.
# Para si algo falla e imprime un resumen corto.
#
# Uso (desde PowerShell, en la carpeta de la app):
#   .\publicar.ps1 -Version 1.5.2 -NotasEs "Nuevo: ...","Arreglo: ..." -NotasEn "New: ...","Fix: ..." -DryRun
#   .\publicar.ps1 -Version 1.5.2 -NotasArchivo notas.txt            (líneas "- " español y "+ " inglés)
# -DryRun: revisa todo y corre las pruebas, pero no cambia, compila ni publica nada.
# Solo con el OK de Williams se ejecuta sin -DryRun.
param(
  [Parameter(Mandatory = $true)][ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version,
  [string[]]$NotasEs,
  [string[]]$NotasEn,
  [string]$NotasArchivo,
  [string]$Resumen,          # texto del commit tras "Versión X: " (por defecto, la primera nota en español)
  [string]$Respaldo = 'C:\ClaudeCode\_Apps\ClaudePresence_Traspaso',
  [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
Set-Location $root
$utf8 = New-Object Text.UTF8Encoding $false
$hecho = New-Object System.Collections.Generic.List[string]
$avisos = New-Object System.Collections.Generic.List[string]
$log = Join-Path $root 'build\publicar.log'
$tag = "v$Version"
$publicado = $false     # true en cuanto algo sale de la PC (push)

function Paso($t) { Write-Host "» $t" -ForegroundColor Cyan }
function Ok($t) { $hecho.Add($t); Write-Host "  ✓ $t" -ForegroundColor Green }
function Aviso($t) { $avisos.Add($t); Write-Host "  ! $t" -ForegroundColor Yellow }
function Leer($p) { [IO.File]::ReadAllText($p) }
function Escribir($p, $t) { [IO.File]::WriteAllText($p, $t, $utf8) }
function Gitx { $ErrorActionPreference = 'Continue'; $o = & git @args 2>&1; if ($LASTEXITCODE -ne 0) { throw "git $($args -join ' '): $o" }; $o }
function Cola($archivo, $n = 25) { if (Test-Path $archivo) { Get-Content $archivo -Tail $n | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray } } }
function Silencioso($desc, [scriptblock]$cmd) {
  $ErrorActionPreference = 'Continue'   # en PowerShell 5.1 el texto de stderr no debe cortar el script
  New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
  & $cmd *> $log
  if ($LASTEXITCODE -ne 0) { Write-Host "  ✗ $desc falló. Últimas líneas de build\publicar.log:" -ForegroundColor Red; Cola $log; throw "$desc falló" }
}
function Sin-Punto($s) { $s.Trim().TrimEnd('.').Trim() }
function Con-Punto($s) { $s = $s.Trim(); if ($s -match '[.!?…]$') { $s } else { "$s." } }
function Js($s) { '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }

try {
  # ---------- 0. Comprobaciones (no cambian nada) ----------
  Paso 'Comprobaciones'
  if ($NotasArchivo) {
    $lineas = Get-Content -LiteralPath $NotasArchivo -Encoding UTF8 | ForEach-Object { $_.Trim() }
    $NotasEs = @($lineas | Where-Object { $_ -like '- *' } | ForEach-Object { $_.Substring(2) })
    $NotasEn = @($lineas | Where-Object { $_ -like '+ *' } | ForEach-Object { $_.Substring(2) })
  }
  $NotasEs = @($NotasEs | Where-Object { $_ -and $_.Trim() } | ForEach-Object { Sin-Punto $_ })
  $NotasEn = @($NotasEn | Where-Object { $_ -and $_.Trim() } | ForEach-Object { Sin-Punto $_ })
  if (-not $NotasEs.Count -or -not $NotasEn.Count) { throw 'Faltan notas: usa -NotasEs y -NotasEn, o -NotasArchivo con líneas "- " (ES) y "+ " (EN).' }
  if ($NotasEs.Count -ne $NotasEn.Count) { Aviso "Hay $($NotasEs.Count) notas en español y $($NotasEn.Count) en inglés." }

  $appPy = Join-Path $root 'app.py'
  $pagJs = Join-Path $root 'pagina\src\index.js'
  $app = Leer $appPy
  $m = [regex]::Match($app, '(?m)^APP_VERSION\s*=\s*"([^"]+)"')
  if (-not $m.Success) { throw 'No encuentro APP_VERSION en app.py' }
  $anterior = $m.Groups[1].Value
  $r = [regex]::Match($app, '(?m)^UPDATE_REPO\s*=\s*"([^"]+)"')
  if (-not $r.Success) { throw 'No encuentro UPDATE_REPO en app.py' }
  $repo = $r.Groups[1].Value
  if ([version]$Version -le [version]$anterior) { throw "La versión $Version no es mayor que la actual ($anterior)." }

  foreach ($t in 'git', 'python', 'gh', 'npx') {
    if (-not (Get-Command $t -ErrorAction SilentlyContinue)) { if ($DryRun) { Aviso "No encuentro '$t' en el PATH." } else { throw "No encuentro '$t' en el PATH." } }
  }
  $iscc = @("$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe", "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
            "$env:ProgramFiles\Inno Setup 6\ISCC.exe") | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
  if (-not $iscc) { if ($DryRun) { Aviso 'No encuentro Inno Setup 6.' } else { throw 'No encuentro Inno Setup 6.' } }

  $rama = (Gitx rev-parse --abbrev-ref HEAD | Out-String).Trim()
  if ($rama -ne 'main') { throw "Estás en la rama '$rama': publica desde main (fusiona antes tu rama)." }
  Gitx fetch -q origin main | Out-Null
  $atras = [int]((Gitx rev-list --count 'HEAD..origin/main' | Out-String).Trim())
  if ($atras -gt 0) { throw "main va $atras commit(s) por detrás de GitHub: haz git pull primero." }
  if (Gitx tag -l $tag) { throw "El tag $tag ya existe en local." }
  if (Gitx ls-remote --tags origin "refs/tags/$tag") { throw "El tag $tag ya existe en GitHub." }
  if (Get-Command gh -ErrorAction SilentlyContinue) {
    $ErrorActionPreference = 'Continue'; & gh auth status *> $null; $ErrorActionPreference = 'Stop'
    if ($LASTEXITCODE -ne 0) { if ($DryRun) { Aviso 'gh no tiene sesión: ejecuta gh auth login.' } else { throw 'gh no tiene sesión: ejecuta gh auth login.' } }
  }
  $pag = Leer $pagJs
  if ($pag -notmatch 'const FALLBACK_RELEASES = \[') { throw 'No encuentro FALLBACK_RELEASES en pagina\src\index.js' }
  if ($pag -match "version: `"$([regex]::Escape($Version))`"") { throw "La página ya tiene la versión $Version en el historial." }
  $prohibido = '(^|/)(config\.json|datos/|\.env)|\.log$'
  $cambios = @(Gitx status --porcelain | ForEach-Object { "$_".Substring(3) })
  $malos = @($cambios | Where-Object { $_ -replace '\\', '/' -match $prohibido })
  if ($malos.Count) { throw "Hay archivos personales sin ignorar: $($malos -join ', ')" }
  Ok "Versión $anterior -> $Version, repo $repo, rama main al día"

  # ---------- 1. Pruebas (solo se muestran los errores) ----------
  Paso 'Pruebas'
  $ErrorActionPreference = 'Continue'
  $salida = & python -m pytest -q -p no:cacheprovider tests 2>&1 | Out-String
  $codigo = $LASTEXITCODE
  $ErrorActionPreference = 'Stop'
  if ($codigo -ne 0) {
    $i = $salida.IndexOf('= FAILURES =')
    $txt = if ($i -ge 0) { $salida.Substring($salida.LastIndexOf("`n", $i) + 1) } else { $salida }
    ($txt -split "`r?`n" | Select-Object -Last 40) | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
    throw 'Las pruebas fallaron'
  }
  Ok ((($salida -split "`r?`n") | Where-Object { $_ -match 'passed' } | Select-Object -Last 1).Trim())

  # ---------- 2. Versión e historial de la página ----------
  Paso 'Versión e historial de la página'
  $nl = if ($pag.Contains("`r`n")) { "`r`n" } else { "`n" }
  $fecha = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:00Z")
  $entrada = "  {$nl    version: `"$Version`",$nl    date: `"$fecha`",$nl" +
             "    es: [$(($NotasEs | ForEach-Object { Js $_ }) -join ', ')],$nl" +
             "    en: [$(($NotasEn | ForEach-Object { Js $_ }) -join ', ')],$nl  },$nl"
  $app2 = [regex]::Replace($app, '(?m)^(APP_VERSION\s*=\s*")[^"]+(")', "`${1}$Version`${2}")
  $pag2 = [regex]::Replace($pag, "(const FALLBACK_RELEASES = \[\r?\n)", { param($x) $x.Value + $entrada })
  if ($DryRun) {
    Write-Host "    app.py: APP_VERSION = `"$Version`"" -ForegroundColor DarkGray
    ($entrada.TrimEnd() -split "`r?`n") | ForEach-Object { Write-Host "    index.js: $_" -ForegroundColor DarkGray }
    Ok 'Versión e historial (simulado)'
  } else {
    Escribir $appPy $app2; Escribir $pagJs $pag2
    Ok "APP_VERSION y historial de la página en $Version"
  }

  # ---------- 3. Instalador (PyInstaller + Inno Setup, en silencio) ----------
  Paso 'Instalador'
  $out = Join-Path $root 'build\installer'
  $setups = @("FreePresence-Setup-$Version.exe", 'FreePresence-Setup.exe', 'ClaudePresence-Setup.exe')
  if ($DryRun) {
    Ok "Compilaría $($setups -join ', ') (simulado)"
  } else {
    $bi = Join-Path $root 'instalador\build_instalador.ps1'
    Silencioso 'La compilación' { powershell -NoProfile -ExecutionPolicy Bypass -File $bi -SinPruebas }
    # ClaudePresence-Setup.exe: copia para que las versiones viejas (Claude Presence) se actualicen solas
    Copy-Item (Join-Path $out $setups[0]) (Join-Path $out $setups[2]) -Force
    foreach ($s in $setups) { if (-not (Test-Path (Join-Path $out $s))) { throw "No se generó $s" } }
    $mb = '{0:N1} MB' -f ((Get-Item (Join-Path $out $setups[0])).Length / 1MB)
    Ok "Instalador listo ($mb)"
  }

  # ---------- 4. Commit, tag y push ----------
  Paso 'Commit, tag y push'
  if (-not $Resumen) { $Resumen = ($NotasEs[0] -replace '^(Nuevo|Cambio|Arreglo|Mejora)\s*:\s*', '') }
  $msg = "Versión ${Version}: $Resumen"
  if ($DryRun) {
    $lista = @(Gitx status --porcelain | ForEach-Object { "$_".Substring(3) }) + @('app.py', 'pagina/src/index.js', 'ui/index.html') | Sort-Object -Unique
    Write-Host "    Commit: $msg" -ForegroundColor DarkGray
    Write-Host "    Archivos: $($lista -join ', ')" -ForegroundColor DarkGray
    Ok "Commit, tag $tag y push (simulado)"
  } else {
    Gitx add -A | Out-Null
    $staged = @(Gitx diff --cached --name-only)
    $malos = @($staged | Where-Object { $_ -match $prohibido })
    if ($malos.Count) { Gitx reset -q | Out-Null; throw "Commit cancelado, archivos personales: $($malos -join ', ')" }
    Gitx commit -q -m $msg | Out-Null
    Gitx tag $tag HEAD | Out-Null
    $publicado = $true
    Gitx push -q origin refs/heads/main:refs/heads/main | Out-Null
    Gitx push -q origin "refs/tags/${tag}:refs/tags/${tag}" | Out-Null
    Ok "Commit $((Gitx rev-parse --short HEAD | Out-String).Trim()) y tag $tag subidos"
  }

  # ---------- 5. Release en GitHub ----------
  Paso 'Release en GitHub'
  $cuerpo = (($NotasEs | ForEach-Object { '- ' + (Con-Punto $_) }) + ($NotasEn | ForEach-Object { '+ ' + (Con-Punto $_) })) -join "`n"
  if ($DryRun) {
    Write-Host "    Título: FreePresence $Version  ·  archivos: $($setups -join ', ')" -ForegroundColor DarkGray
    ($cuerpo -split "`n") | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
    Ok 'Release (simulado)'
  } else {
    $nf = Join-Path $root 'build\notas_release.md'
    Escribir $nf $cuerpo
    $archivos = $setups | ForEach-Object { Join-Path $out $_ }
    Silencioso 'La release' { gh release create $tag -R $repo --title "FreePresence $Version" --notes-file $nf --verify-tag @archivos }
    Ok "Release https://github.com/$repo/releases/tag/$tag"
  }

  # ---------- 6. Página (Cloudflare) ----------
  Paso 'Página'
  if ($DryRun) { Ok 'npx wrangler deploy en pagina\ (simulado)' }
  else {
    Push-Location (Join-Path $root 'pagina')
    try { Silencioso 'El despliegue de la página' { npx --yes wrangler deploy } } finally { Pop-Location }
    Ok 'Página desplegada'
  }

  # ---------- 7. Carpeta de respaldo ----------
  Paso 'Carpeta de respaldo'
  if (-not (Test-Path $Respaldo)) { Aviso "No existe $Respaldo; no se actualizó el respaldo." }
  else {
    $dest = Join-Path $Respaldo 'codigo_fuente'
    # Solo archivos de git (sin config.json, logs, build ni .git) y sin .claude\
    $archivosGit = @(Gitx ls-files | Where-Object { $_ -notlike '.claude/*' })
    $hoy = Get-Date
    $mes = @('ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic')[$hoy.Month - 1]
    $fechaEs = '{0}-{1}-{2}' -f $hoy.Day, $mes, $hoy.Year
    $leeme = Join-Path $Respaldo '00_LEEME_PRIMERO.md'
    $estado = Join-Path $Respaldo '01_ESTADO_APP.md'
    $l0 = if (Test-Path $leeme) { Leer $leeme } else { $null }
    $e0 = if (Test-Path $estado) { Leer $estado } else { $null }
    if ($l0) {
      $hash = if ($DryRun) { '<commit>' } else { (Gitx rev-parse --short HEAD | Out-String).Trim() }
      $l1 = [regex]::Replace($l0, 'Actualizado: \*\*[^,*]+, v[\d.]+ \(publicada\)', "Actualizado: **$fechaEs, v$Version (publicada)")
      $l1 = [regex]::Replace($l1, 'v[\d.]+ en el commit (?:[0-9a-f]{4,40}|<commit>)', "v$Version en el commit $hash")
    }
    if ($e0) {
      $e1 = [regex]::Replace($e0, '(?m)^# Estado de la app \([^)]*\) — FreePresence v[\d.]+ publicada', "# Estado de la app ($fechaEs) — FreePresence v$Version publicada")
      $e1 = [regex]::Replace($e1, '`APP_VERSION` \([\d.]+\)', "``APP_VERSION`` ($Version)")
      $e1 = [regex]::Replace($e1, '\*\*(v\d+\.\d+\.\d+)\*\*:', '$1:')
      $enl = if ($e1.Contains("`r`n")) { "`r`n" } else { "`n" }
      $linea = "- **v$Version**: " + (($NotasEs | ForEach-Object { $_ }) -join '; ') + '.'
      $e1 = [regex]::Replace($e1, "(## Versiones publicadas\r?\n)", { param($x) $x.Value + $linea + $enl })
    }
    if ($DryRun) {
      Write-Host "    Copiaría $($archivosGit.Count) archivos a $dest" -ForegroundColor DarkGray
      if ($l0 -and $l1 -eq $l0) { Aviso '00_LEEME_PRIMERO.md: no encontré la línea de versión.' }
      if ($e0) { Write-Host "    01_ESTADO_APP.md: $linea" -ForegroundColor DarkGray }
      Ok 'Respaldo (simulado)'
    } else {
      foreach ($f in $archivosGit) {
        $d = Join-Path $dest $f
        New-Item -ItemType Directory -Force (Split-Path $d) | Out-Null
        Copy-Item -LiteralPath (Join-Path $root $f) -Destination $d -Force
      }
      if ($l0) { Escribir $leeme $l1 }
      if ($e0) { Escribir $estado $e1 }
      Ok "Respaldo actualizado ($($archivosGit.Count) archivos)"
    }
  }

  Write-Host ''
  if ($DryRun) { Write-Host "SIMULACIÓN OK: v$Version lista para publicar (no se cambió nada)." -ForegroundColor Green }
  else { Write-Host "PUBLICADA v${Version}: https://github.com/$repo/releases/tag/$tag" -ForegroundColor Green }
  if ($avisos.Count) { Write-Host "Avisos: $($avisos -join ' | ')" -ForegroundColor Yellow }
  exit 0
}
catch {
  Write-Host ''
  Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
  if ($hecho.Count) { Write-Host "Hecho antes del error: $($hecho -join ' | ')" -ForegroundColor DarkGray }
  if (-not $DryRun -and -not $publicado) {
    # Nada salió de la PC: se deshace el cambio de versión para poder reintentar
    & git checkout -- app.py pagina/src/index.js ui/index.html 2>$null
    Write-Host 'No se publicó nada; se deshizo el cambio de versión.' -ForegroundColor Yellow
  } elseif ($publicado) {
    Write-Host 'Ya se subió a GitHub: termina a mano los pasos que faltan (no repitas el script).' -ForegroundColor Yellow
  }
  exit 1
}
