# Genera los iconos PNG de la PWA en public/icons (Windows, System.Drawing).
# Uso: npm run icons
# Logo "Casa" (mismo dibujo que public/favicon.svg, en una rejilla de 120 x 120):
# tejado (30,58)-(60,32)-(90,58), paredes (39,52)-(39,86)-(81,86)-(81,52) y un punto en (60,68).
Add-Type -AssemblyName System.Drawing

$out = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force $out | Out-Null

function New-Icon([int]$size, [string]$path, [double]$contentScale, [bool]$rounded) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.PixelOffsetMode = 'HighQuality'
  $g.Clear([System.Drawing.Color]::Transparent)

  $bg = [System.Drawing.ColorTranslator]::FromHtml('#0b0d0c')
  $accent = [System.Drawing.ColorTranslator]::FromHtml('#5fd4a0')

  # Fondo
  $bgBrush = New-Object System.Drawing.SolidBrush $bg
  if ($rounded) {
    $r = [int]($size * 0.466) # mismo redondeo que el SVG (rx 28 de 120)
    $gp = New-Object System.Drawing.Drawing2D.GraphicsPath
    $gp.AddArc(0, 0, $r, $r, 180, 90)
    $gp.AddArc($size - $r, 0, $r, $r, 270, 90)
    $gp.AddArc($size - $r, $size - $r, $r, $r, 0, 90)
    $gp.AddArc(0, $size - $r, $r, $r, 90, 90)
    $gp.CloseFigure()
    $g.FillPath($bgBrush, $gp)
  } else {
    $g.FillRectangle($bgBrush, 0, 0, $size, $size)
  }

  # Dibujo en unidades de la rejilla de 120, escalado y centrado.
  # contentScale 0.72 = tamaño del SVG; menos = más margen (iconos maskable).
  $k = ($size / 120.0) * ($contentScale / 0.72)
  $g.TranslateTransform($size / 2.0, $size / 2.0)
  $g.ScaleTransform($k, $k)
  $g.TranslateTransform(-60, -60)

  $pen = New-Object System.Drawing.Pen $accent, 9
  $pen.StartCap = 'Round'
  $pen.EndCap = 'Round'
  $pen.LineJoin = 'Round'
  $g.DrawLines($pen, [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 30, 58), (New-Object System.Drawing.PointF 60, 32), (New-Object System.Drawing.PointF 90, 58)))
  $g.DrawLines($pen, [System.Drawing.PointF[]]@((New-Object System.Drawing.PointF 39, 52), (New-Object System.Drawing.PointF 39, 86), (New-Object System.Drawing.PointF 81, 86), (New-Object System.Drawing.PointF 81, 52)))
  $g.FillEllipse((New-Object System.Drawing.SolidBrush $accent), 53, 61, 14, 14)

  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}

New-Icon 192 (Join-Path $out 'pwa-192.png') 0.72 $true
New-Icon 512 (Join-Path $out 'pwa-512.png') 0.72 $true
New-Icon 512 (Join-Path $out 'maskable-512.png') 0.56 $false
New-Icon 180 (Join-Path $out 'apple-touch-icon.png') 0.68 $false
Write-Output "Iconos generados en $out"
