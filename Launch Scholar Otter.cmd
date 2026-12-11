@echo off
if exist "%~dp0dist\Scholar Otter 0.3.5\Scholar Otter.exe" (
  start "" "%~dp0dist\Scholar Otter 0.3.5\Scholar Otter.exe"
) else (
  echo Scholar Otter has not been packaged yet. See README.md for build instructions.
  pause
)

