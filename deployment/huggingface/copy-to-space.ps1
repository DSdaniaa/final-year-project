<#
.SYNOPSIS
    Copy SkinVision backend files into a cloned HuggingFace Space directory.

.DESCRIPTION
    Run this AFTER you've cloned your HuggingFace Space repo locally.
    It copies the backend code, the Dockerfile, the trained YOLO weights,
    and the HF Space README into the target directory.

    Then you cd into the Space dir, commit, and push.

.PARAMETER SpacePath
    Path to your locally cloned HuggingFace Space directory.
    Example: C:\hf\skinvision-api

.EXAMPLE
    .\copy-to-space.ps1 -SpacePath "C:\hf\skinvision-api"
#>

param(
    [Parameter(Mandatory = $true)]
    [string]$SpacePath
)

$ErrorActionPreference = "Stop"

# Resolve project paths relative to this script
$root      = Resolve-Path "$PSScriptRoot\..\..\"
$backend   = Join-Path $root "backend"
$weights   = Join-Path $root "ml-model\weights\best.pt"
$spaceMeta = Join-Path $PSScriptRoot "README.md"

# ── Sanity checks ────────────────────────────────────────
if (-not (Test-Path $SpacePath -PathType Container)) {
    throw "Target path '$SpacePath' is not a directory. Clone your HF Space first."
}
if (-not (Test-Path $weights)) {
    throw "Trained model not found at $weights. Place best.pt there first."
}

Write-Host ""
Write-Host "Source:  $backend" -ForegroundColor Cyan
Write-Host "Weights: $weights" -ForegroundColor Cyan
Write-Host "Target:  $SpacePath" -ForegroundColor Cyan
Write-Host ""

# ── Copy backend code ────────────────────────────────────
Write-Host "Copying backend code..." -ForegroundColor Yellow
$appDst = Join-Path $SpacePath "app"
if (Test-Path $appDst) { Remove-Item $appDst -Recurse -Force }
Copy-Item (Join-Path $backend "app") $SpacePath -Recurse -Force

# Strip __pycache__ + .pyc that may have been copied
Get-ChildItem $appDst -Recurse -Force -Include "__pycache__", "*.pyc" |
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

Copy-Item (Join-Path $backend "requirements.txt") $SpacePath -Force
Copy-Item (Join-Path $backend "Dockerfile")       $SpacePath -Force
Copy-Item (Join-Path $backend ".dockerignore")    $SpacePath -Force

# ── Copy HF Space README (overwrites any existing) ───────
Copy-Item $spaceMeta (Join-Path $SpacePath "README.md") -Force

# ── Copy trained model to root (Dockerfile expects /best.pt) ─
Write-Host "Copying trained model (this may take a moment, ~19 MB)..." -ForegroundColor Yellow
Copy-Item $weights (Join-Path $SpacePath "best.pt") -Force

# ── Done ─────────────────────────────────────────────────
Write-Host ""
Write-Host "Done. Files in HF Space:" -ForegroundColor Green
Get-ChildItem $SpacePath | Select-Object Name, Length, LastWriteTime |
    Format-Table -AutoSize

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  cd `"$SpacePath`""
Write-Host "  git add ."
Write-Host "  git commit -m `"Initial deploy of SkinVision API`""
Write-Host "  git push"
Write-Host ""
Write-Host "Then in HuggingFace Space Settings -> Variables and secrets,"
Write-Host "add the env vars from your local backend/.env file."
