param([string]$Output = 'src/pwa')
Add-Type -AssemblyName System.Drawing
function New-AppIcon([int]$Size, [string]$Name, [float]$Inset) {
    $base = [System.Drawing.Bitmap]::new(1024,1024)
    $canvas = [System.Drawing.Graphics]::FromImage($base)
    $canvas.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    try {
        $canvas.Clear([System.Drawing.Color]::FromArgb(48,32,86))
        $canvas.ScaleTransform(2,2)
        $canvas.TranslateTransform(256,256)
        $canvas.ScaleTransform($Inset,$Inset)
        $canvas.TranslateTransform(-256,-256)
        $white = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(250,246,239))
        $mint = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(160,234,206))
        $stroke = [System.Drawing.Pen]::new($white,16)
        try {
            $stroke.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
            $stroke.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
            $canvas.DrawLine($stroke,256,132,256,245)
            $canvas.DrawLine($stroke,256,246,256,320)
            $canvas.DrawLine($stroke,148,320,364,320)
            $canvas.DrawLine($stroke,148,320,148,350)
            $canvas.DrawLine($stroke,364,320,364,350)
            $canvas.FillEllipse($white,222,89,68,68)
            [System.Drawing.Point[]]$decision = @(
                [System.Drawing.Point]::new(256,166), [System.Drawing.Point]::new(313,224),
                [System.Drawing.Point]::new(256,282), [System.Drawing.Point]::new(199,224)
            )
            $canvas.FillPolygon($mint,$decision)
            $canvas.FillEllipse($white,113,344,70,70)
            $canvas.FillEllipse($white,329,344,70,70)
            $thumb = [System.Drawing.Bitmap]::new($Size,$Size)
            $thumbCanvas = [System.Drawing.Graphics]::FromImage($thumb)
            try {
                $thumbCanvas.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $thumbCanvas.DrawImage($base,0,0,$Size,$Size)
                $target = Join-Path (Resolve-Path -LiteralPath $Output) $Name
                $thumb.Save($target,[System.Drawing.Imaging.ImageFormat]::Png)
            } finally { $thumbCanvas.Dispose(); $thumb.Dispose() }
        } finally { $stroke.Dispose(); $mint.Dispose(); $white.Dispose() }
    } finally { $canvas.Dispose(); $base.Dispose() }
}
New-AppIcon 192 'icon-192.png' 1.0
New-AppIcon 512 'icon-512.png' 1.0
New-AppIcon 512 'icon-maskable-512.png' 0.82
