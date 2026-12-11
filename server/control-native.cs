using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;

// A child enters the kill-on-close job before its first instruction runs.
// Process handles, creation times and executable paths remain pinned to each child.
namespace ScholarOtter {
    public sealed class OwnedChild : IDisposable {
        internal IntPtr Handle;
        public int Id { get; private set; }
        public DateTime CreatedUtc { get; private set; }
        public string Executable { get; private set; }
        internal OwnedChild(IntPtr handle, int id) {
            Handle = handle; Id = id;
            CreatedUtc = CreationTime(); Executable = ImagePath();
        }
        DateTime CreationTime() {
            long created, exited, kernel, user;
            if (!Native.GetProcessTimes(Handle, out created, out exited, out kernel, out user)) throw new Win32Exception();
            return DateTime.FromFileTimeUtc(created);
        }
        string ImagePath() {
            var buffer = new StringBuilder(32768); int size = buffer.Capacity;
            if (!Native.QueryFullProcessImageName(Handle, 0, buffer, ref size)) throw new Win32Exception();
            return buffer.ToString();
        }
        public bool Alive {
            get { return Handle != IntPtr.Zero && Native.WaitForSingleObject(Handle, 0) == 258; }
        }
        public void Stop() {
            if (!Alive) return;
            if (CreationTime() != CreatedUtc || !String.Equals(ImagePath(), Executable, StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("Managed process identity changed; refusing termination.");
            if (!Native.TerminateProcess(Handle, 0)) throw new Win32Exception();
            if (Native.WaitForSingleObject(Handle, 5000) != 0) throw new InvalidOperationException("Managed process did not stop.");
        }
        public void Dispose() { if (Handle != IntPtr.Zero) { Native.CloseHandle(Handle); Handle = IntPtr.Zero; } }
    }

    public sealed class ChildJob : IDisposable {
        IntPtr handle;
        public ChildJob() {
            handle = Native.CreateJobObject(IntPtr.Zero, null);
            if (handle == IntPtr.Zero) throw new Win32Exception();
            var limits = new Native.JobLimits();
            limits.BasicLimitInformation.LimitFlags = 0x2000; // JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
            if (!Native.SetInformationJobObject(handle, 9, ref limits, (uint)Marshal.SizeOf(limits))) {
                var error = new Win32Exception(); Dispose(); throw error;
            }
        }
        public OwnedChild Start(string executable, string arguments, string directory) {
            var startup = new Native.StartupInfo(); startup.cb = Marshal.SizeOf(startup);
            var command = new StringBuilder("\"" + executable + "\" " + arguments);
            Native.ProcessInfo process;
            if (!Native.CreateProcess(executable, command, IntPtr.Zero, IntPtr.Zero, false,
                0x08000004, IntPtr.Zero, directory, ref startup, out process)) throw new Win32Exception();
            try {
                if (!Native.AssignProcessToJobObject(handle, process.hProcess)) throw new Win32Exception();
                var child = new OwnedChild(process.hProcess, process.dwProcessId);
                if (Native.ResumeThread(process.hThread) == UInt32.MaxValue) throw new Win32Exception();
                return child;
            } catch { Native.TerminateProcess(process.hProcess, 1); Native.CloseHandle(process.hProcess); throw; }
            finally { Native.CloseHandle(process.hThread); }
        }
        public void Dispose() { if (handle != IntPtr.Zero) { Native.CloseHandle(handle); handle = IntPtr.Zero; } }
    }

    internal static class Native {
        [StructLayout(LayoutKind.Sequential)] internal struct BasicLimits {
            public long PerProcessUserTimeLimit, PerJobUserTimeLimit;
            public uint LimitFlags;
            public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize;
            public uint ActiveProcessLimit;
            public UIntPtr Affinity;
            public uint PriorityClass, SchedulingClass;
        }
        [StructLayout(LayoutKind.Sequential)] internal struct IoCounters {
            public ulong ReadOperationCount, WriteOperationCount, OtherOperationCount, ReadTransferCount, WriteTransferCount, OtherTransferCount;
        }
        [StructLayout(LayoutKind.Sequential)] internal struct JobLimits {
            public BasicLimits BasicLimitInformation;
            public IoCounters IoInfo;
            public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
        }
        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] internal struct StartupInfo {
            public int cb;
            public string lpReserved, lpDesktop, lpTitle;
            public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
            public short wShowWindow, cbReserved2;
            public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
        }
        [StructLayout(LayoutKind.Sequential)] internal struct ProcessInfo {
            public IntPtr hProcess, hThread;
            public int dwProcessId, dwThreadId;
        }
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] internal static extern IntPtr CreateJobObject(IntPtr attributes, string name);
        [DllImport("kernel32.dll", SetLastError = true)] internal static extern bool SetInformationJobObject(IntPtr job, int infoClass, ref JobLimits limits, uint length);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] internal static extern bool CreateProcess(string app, StringBuilder command, IntPtr processAttrs, IntPtr threadAttrs, bool inherit, uint flags, IntPtr environment, string directory, ref StartupInfo startup, out ProcessInfo process);
        [DllImport("kernel32.dll", SetLastError = true)] internal static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
        [DllImport("kernel32.dll", SetLastError = true)] internal static extern uint ResumeThread(IntPtr thread);
        [DllImport("kernel32.dll", SetLastError = true)] internal static extern bool TerminateProcess(IntPtr process, uint code);
        [DllImport("kernel32.dll")] internal static extern uint WaitForSingleObject(IntPtr handle, uint milliseconds);
        [DllImport("kernel32.dll", SetLastError = true)] internal static extern bool GetProcessTimes(IntPtr process, out long created, out long exited, out long kernel, out long user);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] internal static extern bool QueryFullProcessImageName(IntPtr process, int flags, StringBuilder path, ref int size);
        [DllImport("kernel32.dll")] internal static extern bool CloseHandle(IntPtr handle);
    }
}
