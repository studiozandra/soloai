#!/bin/bash

# Bash script to decrypt environment files locally for testing
# Usage: ./scripts/decrypt-env.sh <tenant> <passphrase> [--development] [--force]

set -e

# Parse arguments
TENANT="$1"
PASSPHRASE="$2"
ENVIRONMENT="production"
FORCE=0

if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <tenant> <passphrase> [--development] [--force]"
    echo "Example: $0 lupinlearn mySecretPass"
    echo "Example: $0 bsos mySecretPass --development --force"
    exit 1
fi

# Parse optional flags
shift 2
while [ "$#" -gt 0 ]; do
    case "$1" in
        --development)
            ENVIRONMENT="development"
            ;;
        --force)
            FORCE=1
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
    shift
done

# Set file paths
SOURCE_FILE=".env.$TENANT.$ENVIRONMENT.gpg"
OUTPUT_FILE=".env.$TENANT.$ENVIRONMENT"

# Check if encrypted file exists
if [ ! -f "$SOURCE_FILE" ]; then
    echo "Error: Encrypted file not found: $SOURCE_FILE"
    exit 1
fi

# Check if output file already exists
if [ -f "$OUTPUT_FILE" ] && [ "$FORCE" -eq 0 ]; then
    echo "Warning: Output file already exists: $OUTPUT_FILE"
    echo "Use --force flag to overwrite"
    exit 1
fi

echo "Decrypting $SOURCE_FILE to $OUTPUT_FILE..."

# Decrypt the file using GPG
gpg --quiet \
    --batch \
    --yes \
    --decrypt \
    --cipher-algo AES256 \
    --passphrase "$PASSPHRASE" \
    --output "$OUTPUT_FILE" \
    "$SOURCE_FILE"

if [ $? -eq 0 ]; then
    echo "Successfully decrypted to $OUTPUT_FILE"
    echo ""
    echo "WARNING:"
    echo "The decrypted file contains sensitive information!"
    echo "- DO NOT commit this file to git"
    echo "- Delete it when you're done: rm $OUTPUT_FILE"
    echo ""
else
    echo "Error: GPG decryption failed"
    exit 1
fi