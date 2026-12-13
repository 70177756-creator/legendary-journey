# Reads GITHUB_REPO and GITHUB_PAT from .env and pushes cleanly to GitHub (never committing .env)
$ErrorActionPreference = "Stop"
$envPath = Join-Path $PSScriptRoot ".env"

if (-not (Test-Path $envPath)) {
    Write-Error ".env file not found in $PSScriptRoot"
    exit 1
}

$cfg = @{}
Get-Content $envPath | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
        $parts = $line.Split("=", 2)
        $cfg[$parts[0].Trim()] = $parts[1].Trim()
    }
}

$repoUrl = $cfg["GITHUB_REPO"]
$pat     = $cfg["GITHUB_PAT"]
$gitName = if ($cfg["GIT_USER_NAME"]) { $cfg["GIT_USER_NAME"] } else { "Muhammad Saim" }
$gitMail = if ($cfg["GIT_USER_EMAIL"]) { $cfg["GIT_USER_EMAIL"] } else { "saimsandhu132@gmail.com" }

if (-not $repoUrl -or -not $pat) {
    Write-Error "Please fill in GITHUB_REPO and GITHUB_PAT inside .env first."
    exit 1
}

git config user.name $gitName
git config user.email $gitMail

git add -A
$status = git status --porcelain
if ($status) {
    git commit -m "Deploy Muhammad Saim Robotics & AI Portfolio and CERN CV"
}

# Construct authenticated HTTPS URL transiently without saving PAT into .git/config
$cleanRepo = $repoUrl -replace "^https://", ""
$authUrl = "https://x-access-token:$pat@$cleanRepo"

if ((git remote) -contains "origin") {
    git remote set-url origin $repoUrl
} else {
    git remote add origin $repoUrl
}

git branch -M main
git push $authUrl main:main --force
Write-Host "Successfully pushed to $repoUrl (ready for Vercel Import + Custom Domain)!" -ForegroundColor Green
