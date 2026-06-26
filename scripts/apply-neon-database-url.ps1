$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "Human-Origin Writer Neon DB migration helper"
Write-Host "Paste the full Neon DATABASE_URL below. It must start with postgresql://"
Write-Host "Do not paste the URL into chat."
Write-Host ""

$databaseUrl = Read-Host "Neon DATABASE_URL"
$databaseUrl = $databaseUrl.Trim()

if (-not $databaseUrl.StartsWith("postgresql://")) {
  Write-Error "Invalid DATABASE_URL. It must start with postgresql://"
  exit 1
}

if ($databaseUrl -notmatch "sslmode=require") {
  Write-Warning "This URL does not include sslmode=require. Neon usually requires SSL."
}

$env:DATABASE_URL = $databaseUrl
Write-Host ""
Write-Host ("DATABASE_URL loaded. Length: " + $databaseUrl.Length)
Write-Host "Running Prisma migration deploy..."
Write-Host ""

npm.cmd run prisma:migrate:deploy

Write-Host ""
Write-Host "Checking Neon DB counts..."
Write-Host ""

node scripts/check-neon-db.mjs

Write-Host ""
Write-Host "Neon DB check finished. You can leave this window open or close it."
