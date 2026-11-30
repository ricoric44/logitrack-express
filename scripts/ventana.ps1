param([string]$Salida)
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices; using System.Text;
public class W {
  public delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EP f, IntPtr l);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
  public struct RECT { public int L, T, R, B; }
}
"@
$script:hwnd = [IntPtr]::Zero
[W]::EnumWindows({ param($h, $l) $sb = New-Object Text.StringBuilder 512; [void][W]::GetWindowText($h, $sb, 512)
  if ([W]::IsWindowVisible($h) -and $sb.ToString() -like 'LogiTrack*') { $script:hwnd = $h; return $false }; return $true }, [IntPtr]::Zero) | Out-Null
if ($script:hwnd -eq [IntPtr]::Zero) { throw 'ventana no encontrada' }
$r = New-Object W+RECT; [void][W]::GetWindowRect($script:hwnd, [ref]$r)
$bmp = New-Object Drawing.Bitmap ($r.R - $r.L), ($r.B - $r.T); $g = [Drawing.Graphics]::FromImage($bmp); $dc = $g.GetHdc()
[void][W]::PrintWindow($script:hwnd, $dc, 2); $g.ReleaseHdc($dc); $bmp.Save($Salida)
