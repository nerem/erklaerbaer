[CmdletBinding(SupportsShouldProcess)]
param()
$ErrorActionPreference = 'Stop'
# Einmalige Migration der bekannten alten Testvideo-Ausgaben. Keine Originalassets.
$productionRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../videos/franzoesische-revolution')).Path
$final = Join-Path $productionRoot 'out/ursachen-der-franzoesischen-revolution.mp4'
$qa = Get-Content -LiteralPath (Join-Path $productionRoot 'production/reports/qa-machine.json') -Raw | ConvertFrom-Json
if (-not (Test-Path -LiteralPath $final)) { throw 'Aktueller Film fehlt.' }
if (@($qa.checks.PSObject.Properties | Where-Object Value -EQ $false).Count) { throw 'Technische Prüfung fehlgeschlagen.' }
if ((Get-FileHash -LiteralPath $final -Algorithm SHA256).Hash.ToLowerInvariant() -ne $qa.render.sha256) { throw 'Aktueller Film stimmt nicht mit der geprüften Datei überein.' }
$obsolete = @(
 'out/preview-2026-12-08T21-54-32-524Z.mp4',
 'out/video-2026-12-08T21-57-44-871Z.mp4',
 'out/video-2026-12-08T21-57-44-871Z.srt',
 'out/video-audio-2026-12-08T22-08-29-502Z.mp4',
 'out/video-audio-2026-12-08T22-08-29-502Z.srt',
 'out/video.srt',
 'production/renders'
)
foreach ($relative in $obsolete) {
 $target = Join-Path $productionRoot $relative
 if (-not (Test-Path -LiteralPath $target)) { continue }
 $resolved = (Resolve-Path -LiteralPath $target).Path
 if (-not $resolved.StartsWith($productionRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Ziel außerhalb der Produktion.' }
 $item = Get-Item -LiteralPath $resolved
 if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Verknüpfungen werden nicht entfernt.' }
 if ($PSCmdlet.ShouldProcess($resolved, 'Abgelöste Ausgabe bzw. doppeltes Medienarchiv entfernen')) {
   if ($item.PSIsContainer) { Remove-Item -LiteralPath $resolved -Recurse -Force }
   else { Remove-Item -LiteralPath $resolved -Force }
 }
}

