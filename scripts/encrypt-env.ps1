# PowerShell script to encrypt environment files for secure deployment
# Usage: .\scripts\encrypt-env.ps1 -Tenant <tenant> -Passphrase <passphrase>

param(
    [Parameter(Mandatory=$true)]
    [string]$Tenant,

    [Parameter(Mandatory=$false)]
    [string]$Passphrase = "",

    [Parameter(Mandatory=$false)]
    [string]$EnvFile = "",

    [Parameter(Mandatory=$false)]
    [switch]$Development = $false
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
    $sourceFile = ".env.$Tenant.$environment"
} else {
    $sourceFile = $EnvFile
}

$outputFile = "$sourceFile.gpg"

# Check if source file exists
if (-not (Test-Path $sourceFile)) {
    Write-Error "Environment file not found: $sourceFile"
    exit 1
}

Write-Host "Encrypting $sourceFile to $outputFile..." -ForegroundColor Yellow

# Create a temporary file for the passphrase to avoid escaping issues
$tempPassFile = [System.IO.Path]::GetTempFileName()

try {
    # Write passphrase to temp file (most reliable method for special chars)
    Set-Content -Path $tempPassFile -Value $Passphrase -NoNewline

    # Encrypt the file using GPG with passphrase file
    $gpgArgs = @(
        "--symmetric",
        "--cipher-algo", "AES256",
        "--batch",
        "--yes",
        "--pinentry-mode", "loopback",
        "--passphrase-file", $tempPassFile,
        "--output", $outputFile,
        $sourceFile
    )

    $result = & gpg $gpgArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Error "GPG encryption failed: $result"
        exit 1
    }

    Write-Host "Successfully encrypted to $outputFile" -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANT:" -ForegroundColor Cyan
    Write-Host "1. Add the encrypted file to git: git add $outputFile" -ForegroundColor White
    Write-Host "2. Ensure the passphrase is stored as GPG_PASSPHRASE in GitHub Secrets" -ForegroundColor White
    Write-Host "3. NEVER commit the unencrypted .env file" -ForegroundColor Red
    Write-Host ""

    # Verify the file can be decrypted (optional check)
    Write-Host "Verifying encryption..." -ForegroundColor Yellow
    $testOutput = [System.IO.Path]::GetTempFileName()
    $verifyArgs = @(
        "--quiet",
        "--batch",
        "--yes",
        "--decrypt",
        "--cipher-algo", "AES256",
        "--pinentry-mode", "loopback",
        "--passphrase-file", $tempPassFile,
        "--output", $testOutput,
        $outputFile
    )

    $verifyResult = & gpg $verifyArgs 2>&1
    if ($LASTEXITCODE -eq 0) {
        Remove-Item $testOutput -Force
        Write-Host "Verification successful - file can be decrypted" -ForegroundColor Green
    } else {
        Write-Warning "Could not verify encryption: $verifyResult"
    }

} catch {
    Write-Error "An error occurred: $_"
    exit 1
} finally {
    # Always clean up the temp passphrase file
    if (Test-Path $tempPassFile) {
        Remove-Item $tempPassFile -Force
    }
}