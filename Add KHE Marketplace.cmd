@echo off
setlocal
cd /d "%USERPROFILE%" || exit /b 1
echo This installs the KHE catalog and checks for updates each time you sign in to Windows.
echo To stop updates, delete KHE Marketplace Update from shell:startup.
choice /M "Continue"
if not errorlevel 1 exit /b 1
if errorlevel 2 exit /b 0
where git.exe >nul 2>nul || goto failed
where codex.exe >nul 2>nul || goto failed
set "GIT_TERMINAL_PROMPT=0"
set "GCM_INTERACTIVE=Never"
codex.exe plugin marketplace add https://github.com/Zice-Zhao-khe/khe-codex.git || goto failed
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $folder=[Environment]::GetFolderPath('Startup'); $link=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $folder 'KHE Marketplace Update.lnk')); $link.TargetPath=(Get-Command codex.exe -CommandType Application | Select-Object -First 1).Source; $link.Arguments='plugin marketplace upgrade khe-marketplace'; $link.WorkingDirectory=$env:USERPROFILE; $link.WindowStyle=7; $link.Save()" || goto failed
echo Open Plugins in Codex. Disable KHE Billing before enabling KHE Invoice.
pause
exit /b 0
:failed
echo Setup did not finish. Check Git, Codex CLI and network access.
pause
exit /b 1
