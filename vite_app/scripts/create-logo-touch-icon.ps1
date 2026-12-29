Add-Type -AssemblyName System.Drawing

foreach ($icon in @(@(180, 'runner-deck-mark.png'), @(192, 'deck-icon-192.png'), @(512, 'deck-icon-512.png'))) {
$size = [int]$icon[0]
$bitmap = [System.Drawing.Bitmap]::new($size, $size)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::White)
$scale = $size * 0.72 / 148
$graphics.TranslateTransform([single](($size - 128 * $scale) / 2), [single](($size - 148 * $scale) / 2))
$graphics.ScaleTransform([single]$scale, [single]$scale)
$gold = [System.Drawing.ColorTranslator]::FromHtml('#b99a3f')
$ink = [System.Drawing.ColorTranslator]::FromHtml('#252723')
$pen = [System.Drawing.Pen]::new($gold, 3)
$white = [System.Drawing.Drawing2D.LinearGradientBrush]::new([System.Drawing.RectangleF]::new(5, 3, 118, 132), [System.Drawing.Color]::White, [System.Drawing.ColorTranslator]::FromHtml('#fbfaf6'), 45)
$goldBrush = [System.Drawing.SolidBrush]::new($gold)
$inkBrush = [System.Drawing.SolidBrush]::new($ink)

foreach ($top in @(13, 3)) {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddArc(5, $top, 34, 34, 180, 90)
    $path.AddArc(89, $top, 34, 34, 270, 90)
    $path.AddArc(89, ($top + 98), 34, 34, 0, 90)
    $path.AddArc(5, ($top + 98), 34, 34, 90, 90)
    $path.CloseFigure()
    $graphics.FillPath($white, $path)
    $graphics.DrawPath($pen, $path)
    $path.Dispose()
}
$inset = [System.Drawing.Drawing2D.GraphicsPath]::new()
$inset.AddArc(9, 7, 26, 26, 180, 90)
$inset.AddArc(93, 7, 26, 26, 270, 90)
$inset.AddArc(93, 105, 26, 26, 0, 90)
$inset.AddArc(9, 105, 26, 26, 90, 90)
$inset.CloseFigure()
$insetPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(140, $gold), 1)
$graphics.DrawPath($insetPen, $inset)
$insetPen.Dispose()
$inset.Dispose()
foreach ($center in @(22, 40)) {
    $points = for ($i = 0; $i -lt 10; $i++) {
        $angle = -[Math]::PI / 2 + $i * [Math]::PI / 5
        $radius = if ($i % 2 -eq 0) { 7 } else { 3 }
        [System.Drawing.PointF]::new(($center + $radius * [Math]::Cos($angle)), (21 + $radius * [Math]::Sin($angle)))
    }
    $graphics.FillPolygon($goldBrush, [System.Drawing.PointF[]]$points)
}
foreach ($bar in @(@(18,86,17,18), @(43,68,17,36), @(68,42,17,62), @(93,59,17,45), @(18,113,72,2), @(18,120,45,2))) {
    $graphics.FillRectangle($inkBrush, $bar[0], $bar[1], $bar[2], $bar[3])
}
$destination = Join-Path $PSScriptRoot "../public/$($icon[1])"
$bitmap.Save($destination, [System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose()
$bitmap.Dispose()
$pen.Dispose()
$white.Dispose()
$goldBrush.Dispose()
$inkBrush.Dispose()
}
