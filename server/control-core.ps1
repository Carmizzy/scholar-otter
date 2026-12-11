$ErrorActionPreference = 'Stop'
if (!('ScholarOtter.ChildJob' -as [type])) { Add-Type -Path (Join-Path $PSScriptRoot 'control-native.cs') }

function New-ScholarControl {
    param([Parameter(Mandatory = $true)][string]$Root)
    $node = Get-Command node.exe -ErrorAction SilentlyContinue
    $localNode = Join-Path $Root 'server/bin/node.exe'
    $nodePath = if (Test-Path -LiteralPath $localNode -PathType Leaf) { [IO.Path]::GetFullPath($localNode) } elseif ($node) { $node.Source } else { Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' }
    return [pscustomobject]@{
        Root = [IO.Path]::GetFullPath($Root); NodePath = $nodePath
        LocalUrl = 'http://127.0.0.1:4173'; PublicUrl = 'https://scholarotter.com'
        Mode = 'Off'; Message = 'Off. The website server and public tunnel are stopped.'
        Job = $null; Server = $null; Tunnel = $null; LastPublicCheck = [datetime]::MinValue
        PublicVerified = $false; PublicCheckedAt = $null
    }
}

function Test-ScholarHealth {
    param([string]$BaseUrl)
    try {
        $request = [Net.HttpWebRequest]::Create($BaseUrl + '/health')
        $request.Timeout = 1500; $request.ReadWriteTimeout = 1500
        $request.AllowAutoRedirect = $false
        $request.Proxy = $null
        $response = $request.GetResponse()
        try {
            if ([int]$response.StatusCode -ne 200) { return $false }
            $reader = New-Object IO.StreamReader($response.GetResponseStream())
            try {
                $buffer = New-Object char[] 4097
                $count = $reader.ReadBlock($buffer, 0, $buffer.Length)
                if ($count -gt 4096) { return $false }
                $body = (-join $buffer[0..($count - 1)]) | ConvertFrom-Json
                return ($body.ok -eq $true -and $body.app -eq 'scholar-otter')
            } finally { $reader.Dispose() }
        } finally { $response.Close() }
    } catch { return $false }
}

function Test-ScholarLocal {
    param($Context)
    return ($null -ne $Context.Server -and $Context.Server.Alive -and (Test-ScholarHealth $Context.LocalUrl))
}

function Stop-ScholarControl {
    param($Context)
    $failures = @()
    # Stop the public path first. Pinned handles cannot target a reused PID.
    foreach ($child in @($Context.Tunnel, $Context.Server)) {
        if ($null -ne $child) {
            try { $child.Stop() } catch { $failures += $_.Exception.Message }
        }
    }
    if ($null -ne $Context.Job) { $Context.Job.Dispose(); $Context.Job = $null }
    foreach ($child in @($Context.Tunnel, $Context.Server)) {
        if ($null -ne $child) {
            $deadline = [datetime]::UtcNow.AddSeconds(5)
            while ($child.Alive -and [datetime]::UtcNow -lt $deadline) { Start-Sleep -Milliseconds 50 }
            if ($child.Alive) { $failures += 'A managed process did not stop.' } else { $child.Dispose() }
        }
    }
    if ($failures.Count -gt 0) {
        $Context.Mode = 'Stop failed'; $Context.Message = 'Could not verify Off. Close the panel to release its process job, then reopen.'
        throw ($failures -join ' ')
    }
    $Context.Tunnel = $null; $Context.Server = $null; $Context.PublicVerified = $false
    $Context.Mode = 'Off'; $Context.Message = 'Off. Managed server and public tunnel are stopped.'
}

function Start-ScholarLocal {
    param($Context)
    if (Test-ScholarLocal $Context) { return }
    Stop-ScholarControl $Context
    if (!(Test-Path -LiteralPath $Context.NodePath -PathType Leaf)) { throw 'Node.js was not found. Install Node.js or make node.exe available on PATH.' }
    $serverPath = Join-Path $Context.Root 'server/site-server.mjs'
    if (!(Test-Path -LiteralPath $serverPath -PathType Leaf)) { throw 'The local website server is missing.' }
    # Never adopt an existing listener, even if it returns a plausible health response.
    $probe = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, 4173)
    try { $probe.Start() } catch { throw 'Port 4173 is already in use. Stop that listener before starting this server.' }
    finally { $probe.Stop() }
    $Context.Job = New-Object ScholarOtter.ChildJob
    try {
        $Context.Server = $Context.Job.Start($Context.NodePath, ('"' + $serverPath + '" --port 4173'), $Context.Root)
        $deadline = [datetime]::UtcNow.AddSeconds(10)
        do {
            if (!$Context.Server.Alive) { throw 'The local website server exited during startup.' }
            if (Test-ScholarLocal $Context) {
                $Context.Mode = 'Local'; $Context.Message = 'Local test running. Public access is Off.'
                return
            }
            Start-Sleep -Milliseconds 150
        } while ([datetime]::UtcNow -lt $deadline)
        throw 'The local website health check did not become ready.'
    } catch { Stop-ScholarControl $Context; throw }
}

function Get-ScholarPublicConfiguration {
    param($Context)
    $settingsPath = Join-Path $Context.Root 'server/private/public.json'
    $tunnelExe = Join-Path $Context.Root 'server/bin/cloudflared.exe'
    if (!(Test-Path -LiteralPath $settingsPath -PathType Leaf) -or !(Test-Path -LiteralPath $tunnelExe -PathType Leaf)) {
        throw 'Public access is not configured. Set up the scholarotter.com Cloudflare tunnel and local server/private/public.json first.'
    }
    try { $settings = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json } catch { throw 'The local public settings file is invalid JSON.' }
    $tunnelId = [string]$settings.tunnelId
    $configPath = [string]$settings.configPath
    if ($tunnelId -notmatch '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' -or
        ![IO.Path]::IsPathRooted($configPath) -or $configPath.Contains('"') -or !(Test-Path -LiteralPath $configPath -PathType Leaf)) {
        throw 'Public settings require a tunnel UUID and an existing absolute tunnel configPath.'
    }
    # Accept only our small, explicit YAML schema. No aliases, overrides, extra
    # hostnames or services can silently publish a different local application.
    # Credentials JSON is never read, and YAML is never displayed or logged.
    $inIngress = $false; $hasTunnel = $false; $credentialsPath = $null
    $pendingHost = $false; $fallback = $false; $hostnames = @()
    foreach ($rawLine in (Get-Content -LiteralPath $configPath)) {
        $line = $rawLine.Trim()
        if (!$line -or $line.StartsWith('#')) { continue }
        if (!$inIngress) {
            if ($line -match '^tunnel:\s*(.+)$' -and !$hasTunnel) {
                if ($Matches[1].Trim().Trim('"').Trim("'") -ne $tunnelId) { throw 'The tunnel config UUID does not match public.json.' }
                $hasTunnel = $true
            } elseif ($line -match '^credentials-file:\s*(.+)$' -and !$credentialsPath) {
                $credentialsPath = $Matches[1].Trim().Trim('"').Trim("'")
            } elseif ($line -eq 'ingress:') { $inIngress = $true }
            else { throw 'Unsupported tunnel YAML. Use only tunnel, credentials-file and the Scholar Otter ingress routes.' }
        } elseif ($line -match '^-\s*hostname:\s*(.+)$' -and !$pendingHost -and !$fallback) {
            $hostname = $Matches[1].Trim().Trim('"').Trim("'")
            if ($hostname -notin @('scholarotter.com', 'www.scholarotter.com') -or $hostname -in $hostnames) {
                throw 'Only scholarotter.com and www.scholarotter.com may be published, each once.'
            }
            $hostnames += $hostname; $pendingHost = $true
        } elseif ($line -match '^service:\s*(.+)$' -and $pendingHost -and !$fallback) {
            if ($Matches[1].Trim().Trim('"').Trim("'") -ne 'http://127.0.0.1:4173') { throw 'Each public hostname must route only to http://127.0.0.1:4173.' }
            $pendingHost = $false
        } elseif ($line -match '^-\s*service:\s*(.+)$' -and !$pendingHost -and !$fallback) {
            if ($Matches[1].Trim().Trim('"').Trim("'") -ne 'http_status:404') { throw 'The final tunnel ingress must be http_status:404.' }
            $fallback = $true
        } else { throw 'Unsupported tunnel ingress. Use apex/www routes to port 4173 followed by a final http_status:404 rule.' }
    }
    if (!$hasTunnel -or !$inIngress -or $pendingHost -or !$fallback -or 'scholarotter.com' -notin $hostnames) {
        throw 'Tunnel configuration needs its UUID, an apex hostname route, and a final http_status:404 rule.'
    }
    if (!$credentialsPath -or ![IO.Path]::IsPathRooted($credentialsPath) -or !(Test-Path -LiteralPath $credentialsPath -PathType Leaf)) {
        throw 'The tunnel requires an existing absolute credentials-file path. Complete Cloudflare tunnel setup first.'
    }
    return [pscustomobject]@{ Executable = $tunnelExe; ConfigPath = $configPath; TunnelId = $tunnelId }
}

function Test-ScholarPublicConfigured {
    param($Context)
    # Availability only: validating a configuration never starts a listener or tunnel.
    try { $null = Get-ScholarPublicConfiguration $Context; return $true }
    catch { return $false }
}

function Start-ScholarPublic {
    param($Context)
    # Validate all prerequisites before changing the current local/Off state.
    $config = Get-ScholarPublicConfiguration $Context
    if ($null -ne $Context.Tunnel -and $Context.Tunnel.Alive) { return }
    Start-ScholarLocal $Context
    try {
        $arguments = 'tunnel --config "' + $config.ConfigPath + '" --no-autoupdate --metrics 127.0.0.1:0 run ' + $config.TunnelId
        $Context.Tunnel = $Context.Job.Start($config.Executable, $arguments, $Context.Root)
        $Context.Mode = 'Public starting'; $Context.Message = 'Tunnel starting. Public HTTPS has not yet been verified.'
        $Context.LastPublicCheck = [datetime]::MinValue; $Context.PublicVerified = $false
    } catch { Stop-ScholarControl $Context; throw }
}

function Update-ScholarControl {
    param($Context)
    if ($Context.Mode -eq 'Off') { return }
    if (!(Test-ScholarLocal $Context)) {
        Stop-ScholarControl $Context
        $Context.Message = 'Off. The local server stopped or failed its health check; its public tunnel was stopped.'
        return
    }
    if ($null -eq $Context.Tunnel) { return }
    if (!$Context.Tunnel.Alive) {
        Stop-ScholarControl $Context
        $Context.Message = 'Off. The public tunnel stopped unexpectedly; the local server was stopped too.'
        return
    }
    if (([datetime]::UtcNow - $Context.LastPublicCheck).TotalSeconds -ge 10) {
        $Context.LastPublicCheck = [datetime]::UtcNow
        $Context.PublicVerified = Test-ScholarHealth $Context.PublicUrl
        if ($Context.PublicVerified) {
            $Context.PublicCheckedAt = [datetime]::Now
            $Context.Mode = 'Public On'
            $Context.Message = 'Public HTTPS verified at ' + $Context.PublicCheckedAt.ToString('T') + '. Local server and managed tunnel are running.'
        } else {
            $Context.Mode = 'Public unverified'
            $Context.Message = 'Local server and tunnel process running. scholarotter.com HTTPS is not verified yet; check tunnel/DNS setup.'
        }
    }
}
