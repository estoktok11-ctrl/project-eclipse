# ==============================================================================
# PROJECT ECLIPSE - Bundler Script (build-bundle.ps1)
# Menggabungkan seluruh modul src/ menjadi satu file bundle.js yang dapat
# dieksekusi secara instan via double-click index.html (file://) maupun web server.
# ==============================================================================

$order = @(
  "constants.js",
  "enemyConfig.js",
  "characterConfig.js",
  "StorageSystem.js",
  "AudioSystem.js",
  "HDAssetUpgrader.js",
  "AssetGenerator.js",
  "SceneManager.js",
  "EnvironmentFX.js",
  "Objects.js",
  "Enemy.js",
  "SkillSystem.js",
  "CharacterAbilitySystem.js",
  "Player.js",
  "HUD.js",
  "TouchControls.js",
  "InputManager.js",
  "LevelBuilder.js",
  "BootScene.js",
  "PreloadScene.js",
  "MenuScene.js",
  "ShopScene.js",
  "LevelSelectScene.js",
  "SettingsScene.js",
  "PauseScene.js",
  "GameOverScene.js",
  "VictoryScene.js",
  "GameScene.js"
)

$rootDir = $PSScriptRoot
$srcPath = Join-Path $rootDir "src"
$found = @{}
Get-ChildItem -Path $srcPath -Recurse -Filter "*.js" | ForEach-Object {
    $found[$_.Name] = $_.FullName
}

$bundleContent = @()
$bundleContent += "/**"
$bundleContent += " * PROJECT ECLIPSE - Standalone All-In-One Game Engine Bundle"
$bundleContent += " * Dirancang agar bisa dibuka langsung via double-click file:// (tanpa error CORS)"
$bundleContent += " * maupun melalui server lokal http:// dan hosting cloud (Vercel)."
$bundleContent += " */"
$bundleContent += "(function(window, document) {"
$bundleContent += "  'use strict';"

foreach ($name in $order) {
    if (-not $found.ContainsKey($name)) {
        Write-Error "File $name tidak ditemukan di folder src!"
        exit 1
    }
    $filePath = $found[$name]
    $lines = [System.IO.File]::ReadAllLines($filePath, [System.Text.Encoding]::UTF8)
    $bundleContent += "`n  /* ================= FILE: $name ================= */"
    $inImport = $false
    foreach ($line in $lines) {
        if ($line -match "^\s*import\s+") {
            if ($line -notmatch ";\s*$") {
                $inImport = $true
            }
            continue
        }
        if ($inImport) {
            if ($line -match ";\s*$") {
                $inImport = $false
            }
            continue
        }
        $cleanLine = $line -replace "^\s*export\s+default\s+", ""
        $cleanLine = $cleanLine -replace "^\s*export\s+(const|class|function|let|var)\s+", "`$1 "
        $cleanLine = $cleanLine -replace "^\s*export\s+\{[^\}]+\};?", ""
        $bundleContent += "  $cleanLine"
    }
}

$mainPath = $found["main.js"]
$mainLines = [System.IO.File]::ReadAllLines($mainPath, [System.Text.Encoding]::UTF8)
$bundleContent += "`n  /* ================= GAME CONFIG & INITIALIZATION ================= */"
foreach ($line in $mainLines) {
    if ($line -match "^\s*import\s+") { continue }
    $cleanLine = $line -replace "^\s*export\s+default\s+", ""
    $cleanLine = $cleanLine -replace "^\s*export\s+(const|class|function|let|var)\s+", "`$1 "
    $bundleContent += "  $cleanLine"
}

$bundleContent += "`n})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);"

$outputPath = Join-Path $rootDir "bundle.js"
[System.IO.File]::WriteAllLines($outputPath, $bundleContent, [System.Text.Encoding]::UTF8)

# Sync ke folder dist/ jika ada
$distDir = Join-Path $rootDir "dist"
if (Test-Path $distDir) {
    Copy-Item -Path $outputPath -Destination (Join-Path $distDir "bundle.js") -Force
    Copy-Item -Path (Join-Path $rootDir "index.html") -Destination (Join-Path $distDir "index.html") -Force
    Copy-Item -Path (Join-Path $rootDir "style.css") -Destination (Join-Path $distDir "style.css") -Force
}

$text = Get-Content $outputPath -Raw
$openB = [regex]::Matches($text, '\{').Count
$closeB = [regex]::Matches($text, '\}').Count
$openP = [regex]::Matches($text, '\(').Count
$closeP = [regex]::Matches($text, '\)').Count

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Bundle Berhasil Dibuat!" -ForegroundColor Green
Write-Host " Ukuran: $((Get-Item $outputPath).Length) bytes" -ForegroundColor Yellow
Write-Host " Braces: $openB / $closeB (Balanced: $($openB -eq $closeB))" -ForegroundColor Gray
Write-Host " Parens: $openP / $closeP (Balanced: $($openP -eq $closeP))" -ForegroundColor Gray
Write-Host "==========================================" -ForegroundColor Cyan
