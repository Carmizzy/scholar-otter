param([switch]$TestLifecycle)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
if ($TestLifecycle) {
    & (Join-Path $projectRoot 'tests/server-control.tests.ps1') -ProjectRoot $projectRoot
    exit
}
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()

# One controller owns one kill-on-close job; reopening never adopts foreign processes.
$hash = [Security.Cryptography.SHA256]::Create()
try { $key = [BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes($projectRoot.ToLowerInvariant()))).Replace('-', '') }
finally { $hash.Dispose() }
$mutex = New-Object Threading.Mutex($false, ('Local\ScholarOtterServer-' + $key))
$ownsMutex = $false
try {
    try { $ownsMutex = $mutex.WaitOne(0) } catch [Threading.AbandonedMutexException] { $ownsMutex = $true }
    if (!$ownsMutex) {
        [void][Windows.Forms.MessageBox]::Show('The Scholar Otter server panel is already open. Use that panel to turn the website On or Off.', 'Scholar Otter Server')
        return
    }
    . (Join-Path $PSScriptRoot 'control-core.ps1')
    $context = New-ScholarControl -Root $projectRoot
    $form = New-Object Windows.Forms.Form
    $form.Text = 'Scholar Otter Server'
    $form.ClientSize = New-Object Drawing.Size(610, 370)
    $form.StartPosition = 'CenterScreen'
    $form.FormBorderStyle = 'FixedDialog'; $form.MaximizeBox = $false
    $form.Font = New-Object Drawing.Font('Segoe UI', 10)
    $form.BackColor = [Drawing.Color]::FromArgb(169, 175, 182)
    $form.ForeColor = [Drawing.Color]::FromArgb(32, 52, 63)
    $form.Icon = New-Object Drawing.Icon((Join-Path $projectRoot 'assets/app-icon.ico'))

    $title = New-Object Windows.Forms.Label
    $title.Text = 'Scholar Otter website'; $title.Location = New-Object Drawing.Point(24, 20)
    $title.Size = New-Object Drawing.Size(560, 34)
    $title.Font = New-Object Drawing.Font('Segoe UI', 18, [Drawing.FontStyle]::Bold)
    $form.Controls.Add($title)
    $state = New-Object Windows.Forms.Label
    $state.Location = New-Object Drawing.Point(24, 65); $state.Size = New-Object Drawing.Size(560, 30)
    $state.Font = New-Object Drawing.Font('Segoe UI', 13, [Drawing.FontStyle]::Bold)
    $form.Controls.Add($state)
    $detail = New-Object Windows.Forms.Label
    $detail.Location = New-Object Drawing.Point(24, 103); $detail.Size = New-Object Drawing.Size(560, 65)
    $form.Controls.Add($detail)
    $local = New-Object Windows.Forms.Button
    $local.Text = 'Turn On (this PC)'; $local.Location = New-Object Drawing.Point(24, 180)
    $local.Size = New-Object Drawing.Size(170, 42); $form.Controls.Add($local)
    $public = New-Object Windows.Forms.Button
    $public.Text = 'Turn public On'; $public.Location = New-Object Drawing.Point(213, 180)
    $public.Size = New-Object Drawing.Size(170, 42); $form.Controls.Add($public)
    $off = New-Object Windows.Forms.Button
    $off.Text = 'Turn Off'; $off.Location = New-Object Drawing.Point(402, 180)
    $off.Size = New-Object Drawing.Size(170, 42); $form.Controls.Add($off)
    foreach ($button in @($local, $public)) {
        $button.BackColor = [Drawing.Color]::FromArgb(56, 175, 205)
        $button.ForeColor = [Drawing.Color]::Black
        $button.FlatStyle = [Windows.Forms.FlatStyle]::Flat
    }
    $off.BackColor = [Drawing.Color]::FromArgb(248, 250, 252)
    $localLink = New-Object Windows.Forms.LinkLabel
    $localLink.Text = 'Open local website: http://127.0.0.1:4173'; $localLink.Location = New-Object Drawing.Point(24, 242)
    $localLink.Size = New-Object Drawing.Size(560, 25); $form.Controls.Add($localLink)
    $publicLink = New-Object Windows.Forms.LinkLabel
    $publicLink.Text = 'Open public website: https://scholarotter.com'; $publicLink.Location = New-Object Drawing.Point(24, 272)
    $publicLink.Size = New-Object Drawing.Size(560, 25); $form.Controls.Add($publicLink)
    $notice = New-Object Windows.Forms.Label
    $notice.Text = 'Closing this panel turns the website Off. Keep this PC awake while On.'
    $notice.Location = New-Object Drawing.Point(24, 322); $notice.Size = New-Object Drawing.Size(560, 30)
    $form.Controls.Add($notice)

    $refresh = {
        $publicReady = Test-ScholarPublicConfigured $context
        $public.Enabled = $publicReady
        $public.Text = if ($publicReady) { 'Turn public On' } else { 'Public not configured' }
        $state.Text = if ($context.Mode -eq 'Local') { 'On (this PC only)' } else { $context.Mode }
        $state.ForeColor = if ($context.Mode -eq 'Public On') { [Drawing.Color]::DarkGreen } elseif ($context.Mode -eq 'Off') { [Drawing.Color]::FromArgb(60, 70, 65) } else { [Drawing.Color]::DarkGoldenrod }
        $detail.Text = $context.Message
        if ($context.Mode -eq 'Off' -and !$publicReady) {
            $detail.Text = "Server stopped. Click Turn On (this PC) to preview locally.`r`nPublic access is not set up; this PC is not publishing scholarotter.com."
        }
        $localLink.Enabled = ($context.Mode -ne 'Off' -and $null -ne $context.Server -and $context.Server.Alive)
        $publicLink.Enabled = $context.PublicVerified
        $publicLink.Text = if ($publicReady) { 'Open public website: https://scholarotter.com' } else { 'Public website: not connected (local testing only)' }
    }
    $perform = {
        param([scriptblock]$Action)
        $timer.Stop(); $local.Enabled = $false; $public.Enabled = $false; $off.Enabled = $false
        $form.UseWaitCursor = $true
        try { & $Action } catch {
            [void][Windows.Forms.MessageBox]::Show($_.Exception.Message, 'Scholar Otter Server', [Windows.Forms.MessageBoxButtons]::OK, [Windows.Forms.MessageBoxIcon]::Warning)
        } finally {
            $form.UseWaitCursor = $false
            $local.Enabled = $true; $off.Enabled = $true
            & $refresh; $timer.Start()
        }
    }
    $timer = New-Object Windows.Forms.Timer
    $timer.Interval = 1000
    $timer.Add_Tick({
        $timer.Stop()
        try { Update-ScholarControl $context } catch { $context.Message = 'Cleanup could not be verified. Close this panel to release all owned processes, then reopen.' }
        finally { & $refresh; $timer.Start() }
    })
    $local.Add_Click({ & $perform { if ($context.Tunnel) { Stop-ScholarControl $context }; Start-ScholarLocal $context } })
    $public.Add_Click({ & $perform { Start-ScholarPublic $context } })
    $off.Add_Click({ & $perform { Stop-ScholarControl $context } })
    $localLink.Add_LinkClicked({ if ($localLink.Enabled) { Start-Process $context.LocalUrl } })
    $publicLink.Add_LinkClicked({ if ($publicLink.Enabled) { Start-Process $context.PublicUrl } })
    $form.Add_FormClosing({ $timer.Stop(); try { Stop-ScholarControl $context } catch { if ($context.Job) { $context.Job.Dispose() } } })
    & $refresh; $timer.Start()
    try { [void]$form.ShowDialog() } finally { $timer.Dispose(); $form.Dispose(); Stop-ScholarControl $context }
} catch {
    [void][Windows.Forms.MessageBox]::Show('The server panel could not start. ' + $_.Exception.Message, 'Scholar Otter Server')
} finally {
    if ($ownsMutex) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
