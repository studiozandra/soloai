#!/bin/bash

# Bash script to encrypt environment files for secure deployment
# Usage: ./scripts/encrypt-env.sh <tenant> <passphrase> [--development]

set -e

# Parse arguments
TENANT="$1"
PASSPHRASE="$2"
ENVIRONMENT="production"

if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <tenant> <passphrase> [--development]"
    echo "Example: $0 lupinlearn mySecretPass"
    echo "Example: $0 bsos mySecretPass --development"
    exit 1
fi

# Check for development flag
if [ "$3" == "--development" ]; then
    ENVIRONMENT="development"
fi

# Set file paths
SOURCE_FILE=".env.$TENANT.$ENVIRONMENT"
OUTPUT_FILE="$SOURCE_FILE.gpg"

# Check if source file exists
if [ ! -f "$SOURCE_FILE" ]; then
    echo "Error: Environment file not found: $SOURCE_FILE"
    exit 1
fi

echo "Encrypting $SOURCE_FILE to $OUTPUT_FILE..."

# Encrypt the file using GPG
gpg --symmetric \
    --cipher-algo AES256 \
    --batch \
    --yes \
    --passphrase "$PASSPHRASE" \
    --output "$OUTPUT_FILE" \
    "$SOURCE_FILE"

if [ $? -eq 0 ]; then
    echo "Successfully encrypted to $OUTPUT_FILE"
    echo ""
    echo "IMPORTANT:"
    echo "1. Add the encrypted file to git: git add $OUTPUT_FILE"
    echo "2. Ensure the passphrase is stored as GPG_PASSPHRASE in GitHub Secrets"
    echo "3. NEVER commit the unencrypted .env file"
    echo ""

    # Verify the file can be decrypted
    echo "Verifying encryption..."
    TEMP_FILE=$(mktemp)
    gpg --quiet --batch --yes --decrypt \
        --cipher-algo AES256 \
        --passphrase "$PASSPHRASE" \
        --output "$TEMP_FILE" \
        "$OUTPUT_FILE"

    if [ $? -eq 0 ]; then
        rm -f "$TEMP_FILE"
        echo "Verification successful - file can be decrypted"
    else
        echo "Warning: Could not verify encryption"
    fi
else
    echo "Error: GPG encryption failed"
    exit 1
fi