<#
.SYNOPSIS
  Starts a local Anvil fork of BNB Smart Chain Mainnet (chainId 56) for $0 E2E testing.
.DESCRIPTION
  Reads NEXT_PUBLIC_RPC_URL from frontend/.env.local so your Alchemy/QuickNode key is
  never hardcoded or committed. Optionally prints how to fund test accounts with USDT.
.EXAMPLE
  .\contracts\scripts\fork-bnb.ps1
#>
param(
  [int]$Port = 8545
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$EnvFile = Join-Path $RepoRoot "frontend\.env.local"

if (-not (Test-Path $EnvFile)) {
  Write-Error "frontend\.env.local not found. Copy frontend\.env.example first and set NEXT_PUBLIC_RPC_URL."
}

$RpcUrl = $null
foreach ($line in Get-Content $EnvFile) {
  if ($line -match '^\s*NEXT_PUBLIC_RPC_URL\s*=\s*(.+)\s*$') {
    $RpcUrl = $Matches[1].Trim()
    break
  }
}

if ([string]::IsNullOrWhiteSpace($RpcUrl)) {
  Write-Error "NEXT_PUBLIC_RPC_URL is empty in frontend\.env.local."
}

if ($RpcUrl -match "bsc-dataseed\.binance\.org") {
  Write-Warning "bsc-dataseed.binance.org does not support full historical state/getLogs. Use an archive RPC (e.g. Alchemy) for reliable forking."
}

$AnvilInfo = Get-Command anvil -ErrorAction SilentlyContinue
$AnvilCmd = if ($AnvilInfo) { $AnvilInfo.Source } else { $null }
if (-not $AnvilCmd) {
  $Fallback = Join-Path $env:USERPROFILE ".foundry\bin\anvil.exe"
  if (Test-Path $Fallback) { $AnvilCmd = $Fallback }
}
if (-not $AnvilCmd) {
  Write-Error "Anvil not found. Install Foundry (https://getfoundry.sh) or add ~/.foundry/bin to PATH."
}

Write-Host ""
Write-Host "Starting StillWell BNB Chain (56) local fork..." -ForegroundColor Cyan
Write-Host "  Local RPC : http://127.0.0.1:$Port"
Write-Host "  Chain ID  : 56 (forked from configured NEXT_PUBLIC_RPC_URL)"
Write-Host "  Tip       : Temporarily set NEXT_PUBLIC_RPC_URL=http://127.0.0.1:$Port in frontend\.env.local to test in the browser with 0 real BNB."
Write-Host ""

& $AnvilCmd --fork-url $RpcUrl --chain-id 56 --port $Port
