$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$envPath = Join-Path $projectRoot ".env"
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupPath = Join-Path $projectRoot (".env.backup-before-neon-" + $timestamp)

Write-Host ""
Write-Host "Human-Origin Writer: switch app DATABASE_URL to Neon"
Write-Host "Paste the full Neon DATABASE_URL below. Do not paste it into chat."
Write-Host ""

$databaseUrl = Read-Host "Neon DATABASE_URL"
$databaseUrl = $databaseUrl.Trim()

if (-not $databaseUrl.StartsWith("postgresql://")) {
  Write-Error "Invalid DATABASE_URL. It must start with postgresql://"
  exit 1
}

if ($databaseUrl -notmatch "neon\.tech") {
  Write-Warning "This URL does not look like a Neon URL."
}

if ($databaseUrl -notmatch "sslmode=require") {
  Write-Warning "This URL does not include sslmode=require. Neon usually requires SSL."
}

Copy-Item -LiteralPath $envPath -Destination $backupPath -Force

$lines = Get-Content -LiteralPath $envPath
$found = $false
$updated = foreach ($line in $lines) {
  if ($line -match "^DATABASE_URL=") {
    $found = $true
    "DATABASE_URL=$databaseUrl"
  } else {
    $line
  }
}

if (-not $found) {
  $updated += "DATABASE_URL=$databaseUrl"
}

Set-Content -LiteralPath $envPath -Value $updated -Encoding UTF8

$env:DATABASE_URL = $databaseUrl

Write-Host ""
Write-Host ("Updated .env DATABASE_URL. Length: " + $databaseUrl.Length)
Write-Host ("Backup: " + $backupPath)
Write-Host ""
Write-Host "Checking Neon DB from the app project..."
node scripts/check-neon-db.mjs

Write-Host ""
Write-Host "Restarting Human-Origin Writer server on 0.0.0.0:3100..."

$processes = Get-CimInstance Win32_Process -Filter "name = 'node.exe'" |
  Where-Object {
    $_.CommandLine -like "*human-origin-writer*" -and
    ($_.CommandLine -like "*next*" -or $_.CommandLine -like "*start-server*" -or $_.CommandLine -like "*.next*dev*")
  }

foreach ($process in $processes) {
  Stop-Process -Id $process.ProcessId -Force
}

Start-Process npm.cmd -ArgumentList @("run", "dev:network") -WorkingDirectory $projectRoot -WindowStyle Hidden

Start-Sleep -Seconds 6

Write-Host ""
Write-Host "Verifying local app and Neon-backed stats..."
curl.exe --http1.1 -s -o NUL -w "HOME %{http_code}`n" http://127.0.0.1:3100/
curl.exe --http1.1 -s -o NUL -w "STATS %{http_code}`n" http://127.0.0.1:3100/api/datasets/stats
curl.exe --http1.1 -s http://127.0.0.1:3100/api/datasets/stats

Write-Host ""
Write-Host "Done. Human-Origin Writer is now configured to use Neon in .env."
