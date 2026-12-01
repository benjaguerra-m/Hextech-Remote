@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $lnk = $ws.CreateShortcut([Environment]::GetFolderPath('Desktop') + '\Hextech Remote.lnk'); $lnk.TargetPath = 'wscript.exe'; $lnk.Arguments = '\"%~dp0Hextech Remote.vbs\"'; $lnk.WorkingDirectory = '%~dp0'; $lnk.IconLocation = '%~dp0public\icons\hextech.ico,0'; $lnk.Save()"
echo Desktop shortcut "Hextech Remote" created!
pause
