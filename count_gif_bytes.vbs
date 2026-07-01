Set stream = CreateObject("ADODB.Stream")
stream.Type = 1
stream.Open
stream.LoadFromFile WScript.Arguments(0)
bytes = stream.Read
count = 0
For i = 1 To LenB(bytes)
    If AscB(MidB(bytes, i, 1)) = &H2C Then count = count + 1
Next
WScript.Echo count
stream.Close