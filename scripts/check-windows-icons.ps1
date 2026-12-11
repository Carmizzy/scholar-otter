param([string]$Executable = 'C:\Users\pwkmi\Documents\FakeOwl\dist\Scholar Otter 0.2.2\Scholar Otter.exe', [long]$WindowHandle = 0, [string]$ExpectedAppId = '')
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class ScholarIconProbe {
  [StructLayout(LayoutKind.Sequential)] public struct PropertyKey { public Guid format; public uint id; }
  [StructLayout(LayoutKind.Explicit, Size=24)] public struct Variant { [FieldOffset(0)] public ushort type; [FieldOffset(8)] public IntPtr text; }
  [ComImport, Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] public interface PropertyStore {
    [PreserveSig] int GetCount(out uint count);
    [PreserveSig] int GetAt(uint index, out PropertyKey key);
    [PreserveSig] int GetValue(ref PropertyKey key, out Variant value);
    [PreserveSig] int SetValue(ref PropertyKey key, ref Variant value);
    [PreserveSig] int Commit();
  }
  [DllImport("shell32.dll")] static extern int SHGetPropertyStoreForWindow(IntPtr window, ref Guid iid, out PropertyStore store);
  [DllImport("ole32.dll")] static extern int PropVariantClear(ref Variant value);
  public static string Property(IntPtr window, uint id) {
    var iid = new Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99");
    PropertyStore store; Marshal.ThrowExceptionForHR(SHGetPropertyStoreForWindow(window, ref iid, out store));
    try {
      var key = new PropertyKey { format = new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"), id = id };
      Variant value; Marshal.ThrowExceptionForHR(store.GetValue(ref key, out value));
      try { return value.type == 31 ? Marshal.PtrToStringUni(value.text) : ""; }
      finally { PropVariantClear(ref value); }
    } finally { Marshal.ReleaseComObject(store); }
  }
  [DllImport("user32.dll", CharSet=CharSet.Auto)] public static extern IntPtr SendMessage(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam);
  [DllImport("user32.dll", EntryPoint="GetClassLongPtrW")] public static extern IntPtr GetClassLongPtr(IntPtr hWnd, int index);
  [DllImport("shell32.dll", CharSet=CharSet.Unicode)] public static extern uint ExtractIconEx(string file, int index, out IntPtr large, out IntPtr small, uint count);
  [DllImport("user32.dll")] public static extern bool DestroyIcon(IntPtr icon);
}
'@
$outputFolder = Join-Path $PSScriptRoot '../artifacts/windows-icons'
New-Item -ItemType Directory -Path $outputFolder -Force | Out-Null
function Save-Icon([IntPtr]$Handle, [string]$Name) {
  if ($Handle -eq [IntPtr]::Zero) { Write-Output "$Name : no icon"; return }
  $icon = [System.Drawing.Icon]::FromHandle($Handle)
  $bitmap = $icon.ToBitmap()
  $bitmap.Save((Join-Path $outputFolder "$Name.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Output "$Name : $($bitmap.Width)x$($bitmap.Height)"
  $bitmap.Dispose()
}
$largeHandle = [IntPtr]::Zero
$smallHandle = [IntPtr]::Zero
[ScholarIconProbe]::ExtractIconEx($Executable, 0, [ref]$largeHandle, [ref]$smallHandle, 1) | Out-Null
Save-Icon $largeHandle 'executable-large'
Save-Icon $smallHandle 'executable-small'
if ($largeHandle -ne [IntPtr]::Zero) { [ScholarIconProbe]::DestroyIcon($largeHandle) | Out-Null }
if ($smallHandle -ne [IntPtr]::Zero) { [ScholarIconProbe]::DestroyIcon($smallHandle) | Out-Null }
if (!$WindowHandle) {
  $window = Get-Process -Name 'Scholar Otter' -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
  if ($window) { $WindowHandle = $window.MainWindowHandle.ToInt64(); Write-Output "Window executable: $($window.Path)" }
}
if ($WindowHandle) {
  $handle = [IntPtr]$WindowHandle
  Save-Icon ([ScholarIconProbe]::SendMessage($handle, 0x7F, [IntPtr]1, [IntPtr]::Zero)) 'window-large'
  Save-Icon ([ScholarIconProbe]::SendMessage($handle, 0x7F, [IntPtr]0, [IntPtr]::Zero)) 'window-small'
  Save-Icon ([ScholarIconProbe]::GetClassLongPtr($handle, -14)) 'class-large'
  $taskbar = @{ appId=[ScholarIconProbe]::Property($handle,5); icon=[ScholarIconProbe]::Property($handle,3); command=[ScholarIconProbe]::Property($handle,2); name=[ScholarIconProbe]::Property($handle,4) }
  $taskbarJson = $taskbar | ConvertTo-Json
  [System.IO.File]::WriteAllText((Join-Path $outputFolder 'taskbar.json'), $taskbarJson, (New-Object System.Text.UTF8Encoding($false)))
  Write-Output $taskbarJson
  if ($ExpectedAppId -and $taskbar.appId -ne $ExpectedAppId) { throw "Taskbar identity mismatch: expected $ExpectedAppId" }
}
