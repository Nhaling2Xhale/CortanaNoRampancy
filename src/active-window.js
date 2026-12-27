const { execFile } = require('child_process');

function run(command, args) {
  return new Promise((resolve) => {
    execFile(command, args, { timeout: 2000, windowsHide: true }, (error, stdout) => {
      if (error) resolve('');
      else resolve(String(stdout || ''));
    });
  });
}

function readActiveWindowTitle() {
  if (process.platform === 'win32') {
    const script = [
      "$code = '[DllImport(""user32.dll"")] public static extern IntPtr GetForegroundWindow(); [DllImport(""user32.dll"")] public static extern int GetWindowText(IntPtr hWnd, System.Text.StringBuilder text, int count);'",
      'Add-Type -MemberDefinition $code -Name Fg -Namespace WinTitle -ErrorAction SilentlyContinue',
      '$handle = [WinTitle.Fg]::GetForegroundWindow()',
      '$buffer = New-Object System.Text.StringBuilder 512',
      '[void][WinTitle.Fg]::GetWindowText($handle, $buffer, $buffer.Capacity)',
      '$buffer.ToString()',
    ].join('; ');
    return run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script]);
  }
  if (process.platform === 'darwin') {
    return run('osascript', [
      '-e',
      'tell application "System Events" to get title of window 1 of (first application process whose frontmost is true)',
    ]);
  }
  return run('xdotool', ['getactivewindow', 'getwindowname']);
}

module.exports = { readActiveWindowTitle };
