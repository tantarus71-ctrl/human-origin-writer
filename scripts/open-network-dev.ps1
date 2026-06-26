$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$script = Join-Path $PSScriptRoot "start-network-dev.ps1"

Start-Process powershell -ArgumentList @(
  "-NoProfile",
  "-ExecutionPolicy", "Bypass",
  "-File", $script
) -WorkingDirectory $ProjectRoot
