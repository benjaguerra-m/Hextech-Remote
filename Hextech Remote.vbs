Set WshShell = CreateObject("WScript.Shell")
Set Fso = CreateObject("Scripting.FileSystemObject")
AppDir = Fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = AppDir

If Not Fso.FolderExists(AppDir & "\node_modules") Then
  MsgBox "Dependencies are not installed yet." & vbCrLf & vbCrLf & "Please double-click Setup.cmd first.", vbExclamation, "Hextech Remote"
  WScript.Quit 1
End If

WshShell.Run "node server.js", 0, False

url = "http://localhost:3000/?qr=1"
healthUrl = "http://127.0.0.1:3000/api/state"

On Error Resume Next
For i = 1 To 32
  Set http = CreateObject("MSXML2.XMLHTTP")
  http.Open "GET", healthUrl, False
  http.Send
  If Err.Number = 0 And http.Status = 200 Then Exit For
  Err.Clear
  WScript.Sleep 250
Next
On Error GoTo 0

browsers = Array( _
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", _
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe", _
  "C:\Program Files\Google\Chrome\Application\chrome.exe", _
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" _
)

launched = False
For Each exe In browsers
  If Fso.FileExists(exe) Then
    WshShell.Run """" & exe & """ --app=" & url & " --window-size=440,760", 1, False
    launched = True
    Exit For
  End If
Next

If Not launched Then
  WshShell.Run url, 1, False
End If
