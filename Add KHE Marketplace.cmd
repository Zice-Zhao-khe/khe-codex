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
set "OLD=https://github.com/Zice-Zhao-khe/khe-marketplace.git"
set "NEW=https://github.com/Zice-Zhao-khe/khe-codex.git"
set "ROOT=%CODEX_HOME%"
if not defined ROOT set "ROOT=%USERPROFILE%\.codex"
set "CACHE=%ROOT%\.tmp\marketplaces\khe-marketplace"
if not exist "%CACHE%\.git" goto register
set "SOURCE="
for /f "delims=" %%U in ('git.exe -C "%CACHE%" remote get-url origin') do set "SOURCE=%%U"
if not "%SOURCE%"=="%OLD%" goto register
choice /M "Replace the old private KHE catalog with the public catalog"
if not errorlevel 1 exit /b 1
if errorlevel 2 exit /b 0
git.exe ls-remote --exit-code "%NEW%" refs/heads/main >nul || goto failed
git.exe -C "%CACHE%" diff --quiet HEAD || goto failed
codex.exe plugin marketplace remove khe-marketplace || goto failed
codex.exe plugin marketplace add "%NEW%" && goto shortcut
echo Restoring the private source.
codex.exe plugin marketplace add "%OLD%"
goto failed
:register
codex.exe plugin marketplace add "%NEW%" || goto failed
:shortcut
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $folder=[Environment]::GetFolderPath('Startup'); $link=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $folder 'KHE Marketplace Update.lnk')); $link.TargetPath=(Get-Command codex.exe -CommandType Application | Select-Object -First 1).Source; $link.Arguments='plugin marketplace upgrade khe-marketplace'; $link.WorkingDirectory=$env:USERPROFILE; $link.WindowStyle=7; $link.Save()" || goto failed
echo Open Plugins in Codex. Disable KHE Billing before enabling KHE Invoice.
pause
exit /b 0
:failed
echo Setup did not finish. Check Git, Codex CLI and network access.
pause
exit /b 1
