import { app } from 'electron';

const RUN_REGISTRY_KEY = 'Software\\Microsoft\\Windows\\CurrentVersion\\Run';
const APP_NAME = 'BlueClip';

export function initAutoStart(enable: boolean): void {
  try {
    if (enable) {
      const psScript = `Set-ItemProperty -Path "HKCU:\\${RUN_REGISTRY_KEY}" -Name "${APP_NAME}" -Value '"${process.execPath}"' -Force`;
      require('child_process').execSync(`powershell -Command "${psScript}"`, { encoding: 'utf-8', windowsHide: true });
    } else {
      const psScript = `Remove-ItemProperty -Path "HKCU:\\${RUN_REGISTRY_KEY}" -Name "${APP_NAME}" -ErrorAction SilentlyContinue`;
      require('child_process').execSync(`powershell -Command "${psScript}"`, { encoding: 'utf-8', windowsHide: true });
    }
  } catch (err) {
    console.error('设置开机自启失败:', err);
  }
}

export function isAutoStartEnabled(): boolean {
  try {
    const result = require('child_process').execSync(
      `powershell -Command "Get-ItemProperty -Path 'HKCU:\\${RUN_REGISTRY_KEY}' -Name '${APP_NAME}' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty '${APP_NAME}'"`,
      { encoding: 'utf-8', windowsHide: true }
    );
    return result.trim().length > 0;
  } catch {
    return false;
  }
}
