param([string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference = 'Stop'
$core = Join-Path $ProjectRoot 'server/control-core.ps1'
if (!(Test-Path -LiteralPath $core)) { throw 'FAIL: Server lifecycle controls have not been implemented.' }
. $core
function Assert-Control($Condition, [string]$Message) { if (!$Condition) { throw "FAIL: $Message" } }
$context = New-ScholarControl -Root $ProjectRoot
try {
    Assert-Control ($context.Mode -eq 'Off') 'a newly opened controller must start Off'
    $fixtureRoot = Join-Path $env:TEMP ('scholar-control-config-' + [guid]::NewGuid())
    $fixturePrivate = Join-Path $fixtureRoot 'server/private'
    $fixtureBin = Join-Path $fixtureRoot 'server/bin'
    [void](New-Item -ItemType Directory -Path $fixturePrivate -Force)
    [void](New-Item -ItemType Directory -Path $fixtureBin -Force)
    $credentialPath = Join-Path $fixturePrivate 'credentials.json'
    $yamlPath = Join-Path $fixturePrivate 'config.yml'
    $settingsPath = Join-Path $fixturePrivate 'public.json'
    $exePath = Join-Path $fixtureBin 'cloudflared.exe'
    try {
        Set-Content -LiteralPath $credentialPath -Value '{}'
        Set-Content -LiteralPath $exePath -Value ''
        @{ tunnelId = '11111111-1111-1111-1111-111111111111'; configPath = $yamlPath } | ConvertTo-Json | Set-Content -LiteralPath $settingsPath
        $routing = "tunnel: 11111111-1111-1111-1111-111111111111`ncredentials-file: $credentialPath`ningress:`n  - hostname: scholarotter.com`n    service: http://127.0.0.1:4173`n  - hostname: www.scholarotter.com`n    service: http://127.0.0.1:4173`n  - service: http_status:404`n"
        Set-Content -LiteralPath $yamlPath -Value $routing
        $configured = New-ScholarControl -Root $fixtureRoot
        $config = Get-ScholarPublicConfiguration $configured
        Assert-Control (Test-ScholarPublicConfigured $configured) 'public control is available only for a valid configuration'
        Assert-Control ($config.TunnelId -eq '11111111-1111-1111-1111-111111111111') 'accept the configured apex and www loopback routes'
        Set-Content -LiteralPath $yamlPath -Value ($routing.Replace('  - service: http_status:404', "  - hostname: unrelated.example`n    service: http://127.0.0.1:9000`n  - service: http_status:404"))
        $refused = $false
        try { [void](Get-ScholarPublicConfiguration $configured) } catch { $refused = $true }
        Assert-Control $refused 'public config must reject unrelated hostnames and local services'
        Assert-Control (!(Test-ScholarPublicConfigured $configured)) 'public control is unavailable for invalid routing'
    } finally {
        foreach ($file in @($credentialPath, $yamlPath, $settingsPath, $exePath)) { Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue }
        foreach ($directory in @($fixturePrivate, $fixtureBin, (Join-Path $fixtureRoot 'server'), $fixtureRoot)) { Remove-Item -LiteralPath $directory -Force -ErrorAction SilentlyContinue }
    }
    $missing = New-ScholarControl -Root (Join-Path $env:TEMP ('scholar-unconfigured-' + [guid]::NewGuid()))
    Assert-Control (!(Test-ScholarPublicConfigured $missing)) 'public control is unavailable before setup'
    try {
        $refused = $false
        try { Start-ScholarPublic $missing } catch { $refused = $true }
        Assert-Control $refused 'public mode must refuse missing configuration'
        Assert-Control ($missing.Mode -eq 'Off' -and $null -eq $missing.Server) 'refusing public must not launch a server'
    } finally { Stop-ScholarControl $missing }
    Start-ScholarLocal $context
    Assert-Control (Test-ScholarLocal $context) 'local mode must serve the real Scholar Otter health endpoint'
    Assert-Control ($context.Server.Executable -eq $context.NodePath) 'record the managed executable identity'
    Assert-Control ($context.Server.CreatedUtc -gt [datetime]::UtcNow.AddMinutes(-1)) 'record the managed creation time'
    $serverId = $context.Server.Id
    $other = New-Object System.Diagnostics.Process
    $other.StartInfo.FileName = $context.NodePath
    $other.StartInfo.Arguments = '-e "setInterval(()=>{},1000)"'
    $other.StartInfo.UseShellExecute = $false
    $other.StartInfo.CreateNoWindow = $true
    [void]$other.Start()
    try {
        Stop-ScholarControl $context
        Assert-Control (!(Get-Process -Id $serverId -ErrorAction SilentlyContinue)) 'Off must stop the server process'
        Assert-Control (!$other.HasExited) 'Off must preserve unrelated Node processes'
        Assert-Control (!(Test-ScholarHealth $context.LocalUrl)) 'Off must remove the managed health endpoint'
    } finally { if (!$other.HasExited) { $other.Kill(); $other.WaitForExit() }; $other.Dispose() }
    Start-ScholarLocal $context
    $context.Tunnel = $context.Job.Start($context.NodePath, '-e "setInterval(()=>{},1000)"', $context.Root)
    $tunnelProcess = [Diagnostics.Process]::GetProcessById($context.Tunnel.Id)
    [void]$tunnelProcess.Handle
    $context.Server.Stop()
    try {
        Update-ScholarControl $context
        Assert-Control ($context.Mode -eq 'Off') 'unexpected server failure must turn controls Off'
        Assert-Control ($tunnelProcess.WaitForExit(2000)) 'unexpected server failure must stop the owned tunnel child promptly'
    } finally { $tunnelProcess.Dispose() }
    $identityPath = Join-Path $env:TEMP ('scholar-controller-crash-' + [guid]::NewGuid() + '.json')
    $owner = New-Object Diagnostics.Process
    $owner.StartInfo.FileName = Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe'
    $owner.StartInfo.Arguments = '-NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $PSScriptRoot 'server-control-owner.ps1') + '" -ProjectRoot "' + $ProjectRoot + '" -IdentityPath "' + $identityPath + '"'
    $owner.StartInfo.UseShellExecute = $false; $owner.StartInfo.CreateNoWindow = $true
    [void]$owner.Start()
    $crashChildren = @()
    try {
        $deadline = [datetime]::UtcNow.AddSeconds(15)
        while (!(Test-Path -LiteralPath $identityPath) -and !$owner.HasExited -and [datetime]::UtcNow -lt $deadline) { Start-Sleep -Milliseconds 100 }
        Assert-Control (Test-Path -LiteralPath $identityPath) 'the crash-test controller must start its real server and tunnel child'
        $identity = Get-Content -LiteralPath $identityPath -Raw | ConvertFrom-Json
        foreach ($childId in @($identity.server, $identity.tunnel)) {
            $ownedProcess = [Diagnostics.Process]::GetProcessById($childId)
            [void]$ownedProcess.Handle
            $crashChildren += $ownedProcess
        }
        # Abrupt termination bypasses PowerShell finally blocks and FormClosing.
        $owner.Kill(); $owner.WaitForExit()
        foreach ($ownedProcess in $crashChildren) {
            Assert-Control ($ownedProcess.WaitForExit(5000)) 'crashing the controller must not orphan its server or tunnel child'
        }
        Assert-Control (!(Test-ScholarHealth $context.LocalUrl)) 'controller crash must remove the managed local endpoint'
    } finally {
        if (!$owner.HasExited) { $owner.Kill(); $owner.WaitForExit() }
        $owner.Dispose()
        foreach ($ownedProcess in $crashChildren) { $ownedProcess.Dispose() }
        Remove-Item -LiteralPath $identityPath -Force -ErrorAction SilentlyContinue
    }
    Write-Output 'PASS: default Off; strict public config; unconfigured public refusal; local health; process identities; scoped Off preserving unrelated Node; restart; server failure stops tunnel; abrupt controller crash stops both children.'
} finally { Stop-ScholarControl $context }
