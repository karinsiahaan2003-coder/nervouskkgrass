$names = @('cougar_yawn.gif','cougar_yawn_rotate.gif')
foreach ($name in $names) {
    $path = Join-Path (Get-Location) $name
    Write-Host "--- $name ---"
    if (-not (Test-Path $path)) {
        Write-Host 'MISSING'
        continue
    }
    $bytes = [System.IO.File]::ReadAllBytes($path)
    if ($bytes.Length -lt 10) { Write-Host 'TOO_SHORT'; continue }
    $offset = 6 + 7
    $packed = $bytes[10]
    if ($packed -band 0x80) {
        $gctSize = 3 * [math]::Pow(2, (($packed -band 0x07) + 1))
        $offset += [int]$gctSize
    }
    $frames = 0
    while ($offset -lt $bytes.Length) {
        $blockId = $bytes[$offset]
        switch ($blockId) {
            0x3B { break }
            0x2C {
                $frames++
                $offset += 9
                $packed = $bytes[$offset - 1]
                if ($packed -band 0x80) {
                    $lctSize = 3 * [math]::Pow(2, (($packed -band 0x07) + 1))
                    $offset += [int]$lctSize
                }
                # Skip LZW minimum code size byte
                if ($offset -lt $bytes.Length) { $offset++ }
                while ($offset -lt $bytes.Length) {
                    $size = $bytes[$offset]
                    $offset++
                    if ($size -eq 0) { break }
                    $offset += $size
                }
            }
            0x21 {
                $offset += 2
                while ($offset -lt $bytes.Length) {
                    $size = $bytes[$offset]
                    $offset++
                    if ($size -eq 0) { break }
                    $offset += $size
                }
            }
            default { break }
        }
    }
    Write-Host 'frames=' $frames
}
