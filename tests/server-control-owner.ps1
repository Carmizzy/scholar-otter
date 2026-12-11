param([Parameter(Mandatory = $true)][string]$ProjectRoot, [Parameter(Mandatory = $true)][string]$IdentityPath)
$ErrorActionPreference = 'Stop'
. (Join-Path $ProjectRoot 'server/control-core.ps1')
$context = New-ScholarControl -Root $ProjectRoot
try {
    Start-ScholarLocal $context
    # A real, inert child occupies the tunnel slot; it makes no network connections.
    $context.Tunnel = $context.Job.Start($context.NodePath, '-e "setInterval(()=>{},1000)"', $context.Root)
    @{ server = $context.Server.Id; tunnel = $context.Tunnel.Id } | ConvertTo-Json | Set-Content -LiteralPath $IdentityPath
    while ($true) { Start-Sleep -Seconds 1 }
} finally { Stop-ScholarControl $context }
