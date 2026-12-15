# Project Eclipse - Lightweight Development Server for Windows & Mobile Testing
param(
    [int]$Port = 3000
)

# Deteksi IP lokal untuk kemudahan pengetesan di HP dalam 1 jaringan Wi-Fi
$LocalIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254*" } | Select-Object -First 1).IPAddress
if (-not $LocalIP) { $LocalIP = "127.0.0.1" }

$LocalUrl = "http://localhost`:$Port/"
$LanUrl = "http://$LocalIP`:$Port/"
$RootPath = $PSScriptRoot

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".mp3"  = "audio/mpeg"
    ".wav"  = "audio/wav"
    ".ogg"  = "audio/ogg"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")

try {
    $Listener.Start()
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "         PROJECT ECLIPSE - DEV SERVER AKTIF!              " -ForegroundColor Yellow
    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host " • Buka di Browser PC  : $LocalUrl" -ForegroundColor Green
    Write-Host " • Buka di Browser HP  : $LanUrl (Jika di Wi-Fi yang sama)" -ForegroundColor Cyan
    Write-Host " • Tekan CTRL + C di terminal ini untuk berhenti." -ForegroundColor Gray
    Write-Host "==========================================================" -ForegroundColor Cyan

    Start-Process $LocalUrl

    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response

        $LocalPath = $Request.Url.LocalPath
        if ($LocalPath -eq "/" -or $LocalPath -eq "") {
            $LocalPath = "/index.html"
        }

        $CleanPath = $LocalPath.TrimStart("/").Replace("/", "\")
        $FilePath = Join-Path $RootPath $CleanPath

        if (Test-Path $FilePath -PathType Leaf) {
            $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
            $ContentType = $MimeTypes[$Ext]
            if (-not $ContentType) { $ContentType = "application/octet-stream" }

            $Response.ContentType = $ContentType
            $Response.Headers.Add("Access-Control-Allow-Origin", "*")
            $Response.Headers.Add("Cache-Control", "no-cache, no-store, must-revalidate")

            $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
            $Response.ContentLength64 = $Bytes.Length
            $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        } else {
            $Response.StatusCode = 404
            $NotFoundMsg = [System.Text.Encoding]::UTF8.GetBytes("404 File Not Found: $LocalPath")
            $Response.OutputStream.Write($NotFoundMsg, 0, $NotFoundMsg.Length)
        }
        $Response.Close()
    }
}
catch {
    Write-Error $_
}
finally {
    $Listener.Stop()
}
