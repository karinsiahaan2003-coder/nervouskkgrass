$names = @('cougar_yawn.gif','cougar_yawn_rotate.gif')
Add-Type PresentationCore
foreach ($name in $names) {
    $path = Join-Path (Get-Location) $name
    Write-Host "--- $name ---"
    if (-not (Test-Path $path)) {
        Write-Host 'MISSING'
        continue
    }
    $stream = [System.IO.File]::OpenRead($path)
    try {
        $decoder = New-Object System.Windows.Media.Imaging.GifBitmapDecoder($stream, [System.Windows.Media.Imaging.BitmapCreateOptions]::None, [System.Windows.Media.Imaging.BitmapCacheOption]::Default)
        Write-Host 'frames=' $decoder.Frames.Count
    } finally {
        $stream.Dispose()
    }
}
