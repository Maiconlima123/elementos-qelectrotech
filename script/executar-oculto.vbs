' Executa um script PowerShell sem abrir janela de console.
' Uso: wscript.exe //B //Nologo executar-oculto.vbs <script.ps1> [argumentos...]
Option Explicit
Dim shell, cmd, i, args
Set args = WScript.Arguments
If args.Count = 0 Then WScript.Quit 1

Function Quote(s)
    If InStr(s, " ") > 0 Or InStr(s, """") > 0 Or InStr(s, vbTab) > 0 Then
        Quote = """" & Replace(s, """", """""") & """"
    Else
        Quote = s
    End If
End Function

cmd = "powershell.exe -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File " & Quote(args(0))
For i = 1 To args.Count - 1
    cmd = cmd & " " & Quote(args(i))
Next

Set shell = CreateObject("WScript.Shell")
shell.Run cmd, 0, False
WScript.Quit 0
