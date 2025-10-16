# PowerShell script to decrypt environment files locally for testing
# Usage: .\scripts\decrypt-env.ps1 -Tenant <tenant> -Passphrase <passphrase>

param(
    [Parameter(Mandatory=$true)]
    [string]$Tenant,

    [Parameter(Mandatory=$false)]
    [string]$Passphrase = "",

    [Parameter(Mandatory=$false)]
    [string]$EnvFile = "",

    [Parameter(Mandatory=$false)]
    [switch]$Development = $false,

    [Parameter(Mandatory=$false)]
    [switch]$Force = $false
)

# If passphrase not provided, try to get from environment variable
if ([string]::IsNullOrEmpty($Passphrase)) {
    $Passphrase = $env:GPG_PASSPHRASE
    if ([string]::IsNullOrEmpty($Passphrase)) {
        Write-Error "Passphrase must be provided via -Passphrase parameter or GPG_PASSPHRASE environment variable"
        exit 1
    }
}

# Determine environment
$environment = if ($Development) { "development" } else { "production" }

# Set file paths
if ($EnvFile -eq "") {
    $sourceFile = ".env.$Tenant.$environment.gpg"
    $outputFile = ".env.$Tenant.$environment"
} else {
    $sourceFile = $EnvFile
    $outputFile = $sourceFile -replace '\.gpg$', ''
}

# Check if encrypted file exists
if (-not (Test-Path $sourceFile)) {
    Write-Error "Encrypted file not found: $sourceFile"
    exit 1
}

# Check if output file already exists
if ((Test-Path $outputFile) -and -not $Force) {
    Write-Warning "Output file already exists: $outputFile"
    Write-Host "Use -Force flag to overwrite"
    exit 1
}

Write-Host "Decrypting $sourceFile to $outputFile..." -ForegroundColor Yellow

# Create a temporary file for the passphrase to avoid escaping issues
$tempPassFile = [System.IO.Path]::GetTempFileName()

try {
    # Write passphrase to temp file (most reliable method for special chars)
    Set-Content -Path $tempPassFile -Value $Passphrase -NoNewline

    # Decrypt the file using GPG with passphrase file
    $gpgArgs = @(
        "--quiet",
        "--batch",
        "--yes",
        "--decrypt",
        "--cipher-algo", "AES256",
        "--pinentry-mode", "loopback",
        "--passphrase-file", $tempPassFile,
        "--output", $outputFile,
        $sourceFile
    )

    $result = & gpg $gpgArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Error "GPG decryption failed: $result"
        exit 1
    }

    # Verify the file was created and has content
    if (-not (Test-Path $outputFile)) {
        Write-Error "Decryption appeared to succeed but output file not found"
        exit 1
    }

    $fileSize = (Get-Item $outputFile).Length
    if ($fileSize -eq 0) {
        Write-Error "Decrypted file is empty (0 bytes)"
        exit 1
    }

    Write-Host "Successfully decrypted to $outputFile (Size: $fileSize bytes)" -ForegroundColor Green
    Write-Host ""
    Write-Host "WARNING:" -ForegroundColor Red
    Write-Host "The decrypted file contains sensitive information!" -ForegroundColor Yellow
    Write-Host "- DO NOT commit this file to git" -ForegroundColor White
    Write-Host "- Delete it when you're done: Remove-Item $outputFile" -ForegroundColor White
    Write-Host ""

} catch {
    Write-Error "An error occurred: $_"
    exit 1
} finally {
    # Always clean up the temp passphrase file
    if (Test-Path $tempPassFile) {
        Remove-Item $tempPassFile -Force
    }
}