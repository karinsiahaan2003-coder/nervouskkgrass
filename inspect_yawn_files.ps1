$files = @('cougar_yawn.gif', 'cougar_yawn_rotate.gif')
foreach ($file in $files) {
    $path = Join-Path (Get-Location) $file
    if (-not (Test-Path $path)) {
        Write-Host "$file MISSING"
        continue
    }
    $info = Get-Item $path
    Write-Host "--- $file ---"
    Write-Host "Length: $($info.Length)"
    $stream = [System.IO.File]::OpenRead($path)
    try {
        $bytes = New-Object byte[] 16
        $stream.Read($bytes, 0, 16) | Out-Null
        Write-Host "Header: $([System.BitConverter]::ToString($bytes))"
    } finally {
        $stream.Close()
    }
}
