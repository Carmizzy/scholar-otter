# Windows taskbar icon follow-up

Observed: user saw the original otter taskbar icon while running release 0.2.2. Native extraction confirmed the executable, window, and class already held the supplied graduation-logo icon. The window had no explicit AppUserModel ID or relaunch/icon properties; the process used the old prototype identity.

Fix: stable ScholarOtter.Desktop identity; setAppDetails supplies the same window identity, executable icon index 0, display name, and quoted relaunch command before the window is shown. On Windows, use the ICO for the native window to supply proper small and large icon handles. User data remains in the original Scholar Otter directory.

Verification: the native property probe failed against 0.2.2 (empty metadata). Release 0.2.3 passed actual Windows property checks and 72 Node tests. Native icon extraction confirms new-logo 16px small and 32px large icons. The existing 0.2.2 app was closed normally, then 0.2.3 reopened; its actual window properties and icons passed the same probe. No forced process termination or system icon-cache deletion. ZIP and launcher updated.
