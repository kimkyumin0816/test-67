@echo off
cd /d "%~dp0"
if exist "NeonBastionTD.exe" (
  start "" "NeonBastionTD.exe"
) else (
  start "" "resources\index.html"
)
