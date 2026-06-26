$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $projectRoot

Write-Host ""
Write-Host "Human-Origin Writer GitHub publish helper"
Write-Host "Create an empty GitHub repository first, then paste its HTTPS URL here."
Write-Host "Example: https://github.com/YOUR_ID/human-origin-writer.git"
Write-Host ""

$repoUrl = Read-Host "GitHub repository URL"
$repoUrl = $repoUrl.Trim()

if ($repoUrl -notmatch "^https://github\.com/.+/.+\.git$") {
  Write-Error "Invalid GitHub HTTPS repository URL. It should look like https://github.com/YOUR_ID/human-origin-writer.git"
  exit 1
}

$status = git status --short
if ($status) {
  Write-Warning "Working tree is not clean. Review these files before pushing:"
  $status
  Write-Error "Stop: commit or restore changes before publishing."
  exit 1
}

$existingRemote = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0 -and $existingRemote) {
  Write-Host ("origin already exists: " + $existingRemote)
} else {
  git remote add origin $repoUrl
}

$branch = git branch --show-current
if (-not $branch) {
  $branch = "master"
}

Write-Host ""
Write-Host ("Pushing branch: " + $branch)
git push -u origin $branch

Write-Host ""
Write-Host "Push finished. Open this repository in Vercel and import it as a new project."
