$ErrorActionPreference = "Continue"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$WorkDir = Join-Path $ProjectRoot "work"
$OutputDir = Join-Path (Split-Path -Parent $ProjectRoot) "outputs"
$TunnelOut = Join-Path $WorkDir "cloudflared-human-origin.out.log"
$TunnelErr = Join-Path $WorkDir "cloudflared-human-origin.err.log"
$UrlFile = Join-Path $OutputDir "human-origin-current-url.txt"

New-Item -ItemType Directory -Force -Path $WorkDir | Out-Null
New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
Set-Location $ProjectRoot

function Write-Section($message) {
  Write-Host ""
  Write-Host "== $message ==" -ForegroundColor Cyan
}

function Test-HttpOk($url) {
  try {
    $response = Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 8
    return [int]$response.StatusCode -ge 200 -and [int]$response.StatusCode -lt 400
  } catch {
    return $false
  }
}

function Wait-HttpOk($url, $seconds) {
  $deadline = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $deadline) {
    if (Test-HttpOk $url) { return $true }
    Start-Sleep -Seconds 2
  }
  return $false
}

function Get-LanIp {
  $ip = Get-NetIPAddress -AddressFamily IPv4 |
    Where-Object {
      $_.IPAddress -notlike "127.*" -and
      $_.PrefixOrigin -ne "WellKnown" -and
      $_.InterfaceAlias -notlike "vEthernet*"
    } |
    Select-Object -First 1 -ExpandProperty IPAddress

  if (-not $ip) { return "localhost" }
  return $ip
}

Write-Section "Human-Origin Writer always-online launcher"
Write-Host "Project: $ProjectRoot"
Write-Host "NQCF ports are not touched. Human-Origin uses app 3100 and DB 5433."

Write-Section "Start Docker Desktop if needed"
$dockerDesktop = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
if (Test-Path $dockerDesktop) {
  if (-not (Get-Process "Docker Desktop" -ErrorAction SilentlyContinue)) {
    Start-Process $dockerDesktop -WindowStyle Hidden
    Write-Host "Docker Desktop starting..."
  } else {
    Write-Host "Docker Desktop already running."
  }
} else {
  Write-Host "Docker Desktop executable was not found at $dockerDesktop" -ForegroundColor Yellow
}

Write-Section "Ensure PostgreSQL DB on 5433"
$dbReady = Get-NetTCPConnection -LocalPort 5433 -State Listen -ErrorAction SilentlyContinue
if (-not $dbReady) {
  Write-Host "DB port 5433 is not listening. Trying npm run db:up..."
  npm.cmd run db:up
  Start-Sleep -Seconds 8
}

if (Get-NetTCPConnection -LocalPort 5433 -State Listen -ErrorAction SilentlyContinue) {
  Write-Host "DB port 5433 is listening." -ForegroundColor Green
} else {
  Write-Host "DB port 5433 is still not listening. Open Docker Desktop and start human-origin-writer-db." -ForegroundColor Yellow
}

Write-Section "Ensure app server on 3100"
if (Test-HttpOk "http://127.0.0.1:3100/") {
  Write-Host "App server already running on http://127.0.0.1:3100/" -ForegroundColor Green
} else {
  Write-Host "Starting Next.js network server..."
  Start-Process -FilePath "npm.cmd" -ArgumentList @("run", "dev:network") -WorkingDirectory $ProjectRoot -WindowStyle Hidden
  if (Wait-HttpOk "http://127.0.0.1:3100/" 45) {
    Write-Host "App server is ready." -ForegroundColor Green
  } else {
    Write-Host "App server did not become ready within 45 seconds." -ForegroundColor Yellow
  }
}

Write-Section "Ensure Cloudflare quick tunnel"
$humanTunnel = Get-CimInstance Win32_Process |
  Where-Object {
    $_.Name -like "cloudflared*" -and
    $_.CommandLine -match "localhost:3100|127\.0\.0\.1:3100"
  } |
  Select-Object -First 1

if (-not $humanTunnel) {
  Remove-Item $TunnelOut, $TunnelErr -Force -ErrorAction SilentlyContinue
  Start-Process -FilePath "cloudflared.exe" `
    -ArgumentList @("tunnel", "--url", "http://localhost:3100") `
    -RedirectStandardOutput $TunnelOut `
    -RedirectStandardError $TunnelErr `
    -WindowStyle Hidden
  Write-Host "Cloudflare quick tunnel starting..."
  Start-Sleep -Seconds 10
} else {
  Write-Host "Cloudflare tunnel already running for 3100. PID $($humanTunnel.ProcessId)"
}

$tunnelUrl = $null
for ($i = 0; $i -lt 20; $i++) {
  $logText = ""
  if (Test-Path $TunnelErr) { $logText += Get-Content $TunnelErr -Raw -ErrorAction SilentlyContinue }
  if (Test-Path $TunnelOut) { $logText += Get-Content $TunnelOut -Raw -ErrorAction SilentlyContinue }
  $match = [regex]::Match($logText, "https://[a-zA-Z0-9-]+\.trycloudflare\.com")
  if ($match.Success) {
    $tunnelUrl = $match.Value
    break
  }
  Start-Sleep -Seconds 2
}

$lanIp = Get-LanIp
$summary = @(
  "Human-Origin Writer current access",
  "Generated at: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')",
  "PC local: http://127.0.0.1:3100/",
  "LAN/mobile: http://$lanIp`:3100/",
  "Cloudflare quick tunnel: $(if ($tunnelUrl) { $tunnelUrl } else { 'not detected yet - check work/cloudflared-human-origin.err.log' })",
  "",
  "Important: trycloudflare quick URLs can change whenever the tunnel restarts.",
  "For a permanent fixed URL, use a Cloudflare named tunnel with your own domain."
)
$summary | Set-Content -Encoding UTF8 $UrlFile

Write-Section "Access URLs"
$summary | ForEach-Object { Write-Host $_ }

Write-Section "Health checks"
Write-Host "Main page:       $(if (Test-HttpOk 'http://127.0.0.1:3100/') { 'OK' } else { 'FAIL' })"
Write-Host "Dataset API:     $(if (Test-HttpOk 'http://127.0.0.1:3100/api/datasets/stats') { 'OK' } else { 'FAIL' })"
if ($tunnelUrl) {
  $externalStatsUrl = "$tunnelUrl/api/datasets/stats"
  Write-Host "External page:   $(if (Test-HttpOk $tunnelUrl) { 'OK' } else { 'WAIT/FAIL' })"
  Write-Host "External stats:  $(if (Test-HttpOk $externalStatsUrl) { 'OK' } else { 'WAIT/FAIL' })"
}

Write-Host ""
Write-Host "Keep this window open if you want to watch status. Closing it will not stop hidden app/tunnel processes."
while ($true) {
  Start-Sleep -Seconds 300
}
