# Environment File Deployment Guide

This guide explains how to securely deploy environment files using GitHub Actions without exposing sensitive data.

## Overview

The deployment system uses GPG encryption to safely store and deploy environment files. Encrypted files can be committed to the repository, while the decryption passphrase is stored as a GitHub Secret.

## Setup Instructions

### 1. Install GPG (if not already installed)

**Windows (PowerShell):**
```powershell
winget install GnuPG.GnuPG
```

**Linux/Mac:**
```bash
# Usually pre-installed, or:
sudo apt-get install gnupg  # Ubuntu/Debian
brew install gnupg          # macOS
```

### 2. Create GitHub Secret

1. Go to your repository's Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Name: `GPG_PASSPHRASE`
4. Value: Your secure passphrase (use a strong, unique password)

### 3. Encrypt Your Environment Files

**PowerShell (Windows):**
```powershell
# Encrypt production env for LupinLearn
.\scripts\encrypt-env.ps1 -Tenant lupinlearn -Passphrase "your-secret-passphrase"

# Encrypt production env for BSOS
.\scripts\encrypt-env.ps1 -Tenant bsos -Passphrase "your-secret-passphrase"

# Encrypt development env (optional)
.\scripts\encrypt-env.ps1 -Tenant lupinlearn -Passphrase "your-secret-passphrase" -Development
```

**Bash (Linux/Mac):**
```bash
# Make scripts executable
chmod +x scripts/*.sh

# Encrypt production env for LupinLearn
./scripts/encrypt-env.sh lupinlearn "your-secret-passphrase"

# Encrypt production env for BSOS
./scripts/encrypt-env.sh bsos "your-secret-passphrase"

# Encrypt development env (optional)
./scripts/encrypt-env.sh lupinlearn "your-secret-passphrase" --development
```

### 4. Commit Encrypted Files

```bash
# Add only the encrypted files (ending in .gpg)
git add .env.lupinlearn.production.gpg
git add .env.bsos.production.gpg
git commit -m "Add encrypted environment files"
git push
```

## Deployment Process

### How It Works

1. **On Push to Main:** Workflows automatically trigger
2. **Check for Encrypted Files:** Workflows look for `.env.*.production.gpg` files
3. **Decrypt if Present:** Uses the `GPG_PASSPHRASE` secret to decrypt
4. **Deploy:** Copies decrypted env to the server
5. **Cleanup:** Removes all decrypted files from the workspace

### Manual Deployment with Updated Env

You can also trigger deployment manually:

1. Go to Actions → Select workflow (Deploy LupinLearn or Deploy BSOS)
2. Click "Run workflow"
3. Select branch and options
4. Click "Run workflow"

## Updating Environment Variables

### To Update Production Environment:

1. **Get current env file** (if you don't have it):
   ```powershell
   # Decrypt existing file
   .\scripts\decrypt-env.ps1 -Tenant lupinlearn -Passphrase "your-secret-passphrase"
   ```

2. **Edit the env file:**
   ```powershell
   # Edit .env.lupinlearn.production with your changes
   notepad .env.lupinlearn.production
   ```

3. **Re-encrypt the file:**
   ```powershell
   .\scripts\encrypt-env.ps1 -Tenant lupinlearn -Passphrase "your-secret-passphrase"
   ```

4. **Commit and push:**
   ```bash
   git add .env.lupinlearn.production.gpg
   git commit -m "Update production environment variables"
   git push
   ```

5. **Delete local unencrypted file:**
   ```powershell
   Remove-Item .env.lupinlearn.production
   ```

## Security Best Practices

### DO:
✅ Use a strong, unique passphrase for GPG_PASSPHRASE
✅ Store the passphrase in a password manager
✅ Delete unencrypted env files after use
✅ Regularly rotate sensitive credentials
✅ Audit who has access to GitHub Secrets

### DON'T:
❌ Commit unencrypted .env files (they're in .gitignore)
❌ Share the GPG passphrase in plain text
❌ Use the same passphrase for multiple projects
❌ Leave decrypted files on shared systems
❌ Store the passphrase in the repository

## Fallback Behavior

If no encrypted env file is found in the repository:
- Workflows will use existing env files from `E:\Web\*.production`
- This ensures deployments continue working during transition
- Once you add encrypted files, they take precedence

## Troubleshooting

### "GPG decryption failed"
- Verify the GPG_PASSPHRASE secret is set correctly
- Ensure the encrypted file isn't corrupted
- Try re-encrypting the file

### "No environment file available for deployment"
- Either add an encrypted env file to the repo
- Or ensure the fallback file exists at `E:\Web\.env.*.production`

### Testing Decryption Locally
```powershell
# Test decryption without overwriting
.\scripts\decrypt-env.ps1 -Tenant lupinlearn -Passphrase "test" -Force
```

## Alternative Approaches

If you prefer different security methods:

1. **GitHub Secrets Only:** Store each env var as a secret
2. **Azure Key Vault:** Use external secret management
3. **HashiCorp Vault:** Enterprise secret management
4. **AWS Secrets Manager:** If using AWS infrastructure

The current GPG approach balances security with simplicity and doesn't require external services.