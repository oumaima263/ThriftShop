# CI/CD Troubleshooting Guide

## SSH Key Issues

### Error: `error in libcrypto` or `Permission denied`

**Cause**: SSH key is not properly base64 encoded in GitHub Secrets.

**Fix**:

1. Base64 encode your SSH key:

   ```powershell
   # PowerShell (Windows)
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:USERPROFILE\.ssh\fnf_deploy"))

   # Bash (Linux/Mac)
   cat ~/.ssh/fnf_deploy | base64 -w 0
   ```

2. Copy the output and paste it as `VPS_SSH_KEY` in GitHub Secrets.

3. Your workflow should use:
   ```yaml
   echo "${{ secrets.VPS_SSH_KEY }}" | base64 -d > ~/.ssh/id_rsa
   ```

### Available SSH Keys

| Key                 | Purpose                                 |
| ------------------- | --------------------------------------- |
| `fnf_deploy`        | FNF, qalam, bprompt, pedagobridge (VPS) |
| `thriftshop_deploy` | DealDrop/ThriftShop (Hostinger)         |
| `id_ed25519`        | General purpose                         |

## Required GitHub Secrets

| Secret        | Value                      |
| ------------- | -------------------------- |
| `VPS_SSH_KEY` | Base64 encoded private key |
| `VPS_HOST`    | `72.60.132.58`             |
