# Gracefully stops the local server started by "Start Leonet Search.bat".
# Finds the server's console (by its window title, or by the listening port),
# sends it a real Ctrl+C, and only force-closes it if the port is still busy
# after a few seconds.
param([int]$Port = 8780, [string]$Title = 'Leonet Search server')

function Test-Port {
  $c = New-Object System.Net.Sockets.TcpClient
  try { $c.Connect('127.0.0.1', $Port); return $true } catch { return $false } finally { $c.Dispose() }
}

if (-not (Test-Port)) { Write-Host 'Leonet Search was not running.'; exit 0 }

$targets = @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -eq $Title } | ForEach-Object Id)
if (-not $targets) {
  $line = netstat -ano | Select-String "127\.0\.0\.1:$Port\s+\S+\s+LISTENING\s+(\d+)" | Select-Object -First 1
  if ($line) { $owner = [int]$line.Matches[0].Groups[1].Value; if ($owner -gt 0) { $targets = @($owner) } }
}
if (-not $targets) {
  Write-Host "Port $Port is in use, but not by a server this script started. Close that window yourself."
  exit 1
}

Add-Type -Namespace Leonet -Name Con -MemberDefinition @'
[DllImport("kernel32.dll")] public static extern bool FreeConsole();
[DllImport("kernel32.dll")] public static extern bool AttachConsole(uint pid);
[DllImport("kernel32.dll")] public static extern bool SetConsoleCtrlHandler(System.IntPtr handler, bool add);
[DllImport("kernel32.dll")] public static extern bool GenerateConsoleCtrlEvent(uint ev, uint group);
'@

# Ctrl+C reaches every process on a console, so leave ours, join the server's,
# ignore the event ourselves, send it, then come back to the .bat window.
foreach ($procId in $targets) {
  [Leonet.Con]::FreeConsole() | Out-Null
  if ([Leonet.Con]::AttachConsole([uint32]$procId)) {
    [Leonet.Con]::SetConsoleCtrlHandler([System.IntPtr]::Zero, $true) | Out-Null
    [Leonet.Con]::GenerateConsoleCtrlEvent(0, 0) | Out-Null
    Start-Sleep -Milliseconds 300
    [Leonet.Con]::FreeConsole() | Out-Null
  }
}
[Leonet.Con]::AttachConsole([uint32]::MaxValue) | Out-Null
[Leonet.Con]::SetConsoleCtrlHandler([System.IntPtr]::Zero, $false) | Out-Null

$deadline = (Get-Date).AddSeconds(5)
while ((Test-Port) -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 200 }

if (Test-Port) {
  foreach ($procId in $targets) { taskkill /PID $procId /T /F | Out-Null }
  Write-Host 'Leonet Search did not stop in time and was closed.'
  exit 2
} else {
  # The console window closes once the server exits; tidy up if it lingers.
  foreach ($procId in $targets) { Get-Process -Id $procId -ErrorAction SilentlyContinue | Stop-Process -ErrorAction SilentlyContinue }
  Write-Host 'Leonet Search stopped.'
  exit 0
}
