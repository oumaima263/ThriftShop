# Deploy DealDrop to VPS from Windows (run from repo root parent or pass -ProjectRoot)
param(
  [string]$VpsHost = "72.60.132.58",
  [string]$VpsUser = "oumaima",
  [string]$VpsPassword = "Oumaima_IMIE2026!",
  [string]$RemoteDir = "/opt/oumaima",
  [string]$ProjectRoot = "C:\Users\oumai\DealDrop"
)

$ErrorActionPreference = "Stop"

function Ensure-PoshSSH {
  if (-not (Get-Module -ListAvailable -Name Posh-SSH)) {
    Write-Host "Installing Posh-SSH module..."
    Install-Module -Name Posh-SSH -Force -Scope CurrentUser -AllowClobber
  }
  Import-Module Posh-SSH -Force
}

function Write-RemoteEnv {
  param([string]$Path)
  $content = @'
DATABASE_URL="postgresql://oumaima:Oumaima_DB2026!@postgres:5432/db_oumaima"
POSTGRES_USER=oumaima
POSTGRES_PASSWORD=Oumaima_DB2026!
POSTGRES_DB=db_oumaima
DB_PORT=5435
WEB_PORT=3100
API_PORT=3101
API_BASE_URL=http://api:3001
CORS_ORIGINS=http://72.60.132.58:8095,http://72.60.132.58:3100
NEXT_PUBLIC_API_URL=http://72.60.132.58:8095
APP_ENV=production
NODE_ENV=production
JWT_SECRET=dealdrop-prod-jwt-7f3a9c2e1b8d4a6f0e5c9b2d8a1f4e7
ADMIN_JWT_SECRET=dealdrop-prod-admin-jwt-4e8b1c9f2a7d0e3b6c5a8f1d9e2b7c4
ANONYMIZATION_SALT=dealdrop-prod-anon-salt-9d2f6a3e8b1c4f7a0e5d8b2c6f9a1e4
'@
  Set-Content -Path $Path -Value $content -Encoding UTF8 -NoNewline
}

Write-Host "==> Creating archive..."
$parent = Split-Path $ProjectRoot -Parent
$archive = Join-Path $parent "dealdrop-deploy.tar.gz"
if (Test-Path $archive) { Remove-Item $archive -Force }
$folderName = Split-Path $ProjectRoot -Leaf
Push-Location $parent
tar -czf $archive `
  --exclude=node_modules `
  --exclude=.next `
  --exclude=.git `
  --exclude=.turbo `
  --exclude=apps/web/.next `
  --exclude=packages/api/dist `
  --exclude=packages/database/dist `
  $folderName
Pop-Location

Ensure-PoshSSH
$sec = ConvertTo-SecureString $VpsPassword -AsPlainText -Force
$cred = New-Object System.Management.Automation.PSCredential ($VpsUser, $sec)

Write-Host "==> Connecting to $VpsHost..."
$session = New-SSHSession -ComputerName $VpsHost -Credential $cred -AcceptKey -Force

try {
  $remoteArchive = "/tmp/dealdrop-deploy.tar.gz"
  Write-Host "==> Uploading archive..."
  Set-SCPItem -ComputerName $VpsHost -Credential $cred -Path $archive -Destination $remoteArchive -AcceptKey -Force

  $cmds = @"
set -e
sudo mkdir -p $RemoteDir
sudo chown -R ${VpsUser}:${VpsUser} $RemoteDir
cd $RemoteDir
rm -rf app
mkdir -p app
tar -xzf $remoteArchive -C $RemoteDir
mv $RemoteDir/$folderName/* $RemoteDir/app/ 2>/dev/null || mv $RemoteDir/$folderName $RemoteDir/app
rm -rf $RemoteDir/$folderName $remoteArchive
chmod +x $RemoteDir/app/scripts/deploy-vps.sh
"@

  Invoke-SSHCommand -SessionId $session.SessionId -Command $cmds | ForEach-Object {
    if ($_.Output) { $_.Output }
    if ($_.Error) { Write-Host $_.Error -ForegroundColor Yellow }
  }

  $localEnv = Join-Path $env:TEMP "dealdrop-vps.env"
  Write-RemoteEnv -Path $localEnv
  Set-SCPItem -ComputerName $VpsHost -Credential $cred -Path $localEnv -Destination "$RemoteDir/app/.env" -AcceptKey -Force
  Remove-Item $localEnv -Force

  Write-Host "==> Running deploy-vps.sh on server (build may take 10-15 min)..."
  $deploy = Invoke-SSHCommand -SessionId $session.SessionId -Command "cd $RemoteDir/app && bash scripts/deploy-vps.sh" -TimeOut 3600
  if ($deploy.Output) { $deploy.Output }
  if ($deploy.Error) { Write-Host $deploy.Error -ForegroundColor Red }
  if ($deploy.ExitStatus -ne 0) { throw "deploy-vps.sh failed with exit $($deploy.ExitStatus)" }
}
finally {
  Remove-SSHSession -SessionId $session.SessionId | Out-Null
}

Write-Host "==> Deploy complete: http://${VpsHost}:8095"
