$files = @('cougar_yawn.gif','cougar_yawn_rotate.gif')
foreach ($file in $files) {
    $path = Join-Path (Get-Location) $file
    Write-Host "--- $file ---"
    if (-not (Test-Path $path)) {
        Write-Host 'MISSING'
        continue
    }
    $data = [System.IO.File]::ReadAllBytes($path)
    if ($data.Length -lt 20) {
        Write-Host 'TOO_SHORT'
        continue
    }
    $offset = 13
    $packed = $data[10]
    if ($packed -band 0x80) {
        $gctSize = 3 * [math]::Pow(2, (($packed -band 0x07) + 1))
        $offset += [int]$gctSize
    }
    $frames = 0
    while ($offset -lt $data.Length) {
        $byte = $data[$offset]
        if ($byte -eq 0x3B) {
            break
        } elseif ($byte -eq 0x2C) {
            $frames++
            $offset += 10
            if ($offset -ge $data.Length) { break }
            $packed = $data[$offset - 1]
            if ($packed -band 0x80) {
                $lctSize = 3 * [math]::Pow(2, (($packed -band 0x07) + 1))
                $offset += [int]$lctSize
                if ($offset -ge $data.Length) { break }
            }
            # skip LZW minimum code size
            $offset++
            while ($offset -lt $data.Length) {
                $size = $data[$offset]
                $offset++
                if ($size -eq 0) { break }
                $offset += $size
            }
        } elseif ($byte -eq 0x21) {
            if ($offset + 1 -ge $data.Length) { break }
            # Skip extension label byte; we don't need its value for frame counting.
            $offset += 2
            while ($offset -lt $data.Length) {
                $size = $data[$offset]
                $offset++
                if ($size -eq 0) { break }
                $offset += $size
            }
        } else {
            $offset++
        }
    }
    Write-Host "frames=$frames"
}
