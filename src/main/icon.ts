import { nativeImage, NativeImage } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 程序化生成剪贴板样式图标
 * 绘制一个天蓝色圆角剪贴板，带深蓝夹子和白色横线
 */
export function createClipboardIcon(size: number = 32): NativeImage {
  const buffer = Buffer.alloc(size * size * 4);

  function setPixel(x: number, y: number, r: number, g: number, b: number, a: number = 255) {
    if (x < 0 || x >= size || y < 0 || y >= size) return;
    const idx = (y * size + x) * 4;
    // Windows 原生位图为 BGRA 格式，所以 R/B 交换存储
    buffer[idx] = b;
    buffer[idx + 1] = g;
    buffer[idx + 2] = r;
    buffer[idx + 3] = a;
  }

  function fillRect(rx: number, ry: number, rw: number, rh: number, r: number, g: number, b: number) {
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        setPixel(rx + dx, ry + dy, r, g, b);
      }
    }
  }

  function fillRoundedRect(
    rx: number, ry: number, rw: number, rh: number, rad: number,
    r: number, g: number, b: number
  ) {
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) {
        let skip = false;
        // 四个角的圆形检测
        if (x < rx + rad && y < ry + rad) {
          const dx = rx + rad - x, dy = ry + rad - y;
          if (dx * dx + dy * dy > rad * rad) skip = true;
        } else if (x >= rx + rw - rad && y < ry + rad) {
          const dx = x - (rx + rw - rad - 1), dy = ry + rad - y;
          if (dx * dx + dy * dy > rad * rad) skip = true;
        } else if (x < rx + rad && y >= ry + rh - rad) {
          const dx = rx + rad - x, dy = y - (ry + rh - rad - 1);
          if (dx * dx + dy * dy > rad * rad) skip = true;
        } else if (x >= rx + rw - rad && y >= ry + rh - rad) {
          const dx = x - (rx + rw - rad - 1), dy = y - (ry + rh - rad - 1);
          if (dx * dx + dy * dy > rad * rad) skip = true;
        }
        if (!skip) setPixel(x, y, r, g, b);
      }
    }
  }

  // 按比例计算坐标（基于 32px 设计缩放）
  const scale = size / 32;
  const round = (v: number) => Math.round(v * scale);

  const SKY = [14, 165, 233];
  const DARK = [2, 132, 199];
  const WHITE = [255, 255, 255];
  const LIGHT = [186, 230, 253];

  // 剪贴板主体
  fillRoundedRect(round(5), round(12), round(22), round(17), round(3), SKY[0], SKY[1], SKY[2]);

  // 顶部夹子
  fillRoundedRect(round(11), round(3), round(10), round(11), round(2), DARK[0], DARK[1], DARK[2]);

  // 文字横线
  fillRect(round(9), round(16), round(14), Math.max(1, round(1)), WHITE[0], WHITE[1], WHITE[2]);
  fillRect(round(9), round(20), round(10), Math.max(1, round(1)), LIGHT[0], LIGHT[1], LIGHT[2]);
  fillRect(round(9), round(23), round(12), Math.max(1, round(1)), LIGHT[0], LIGHT[1], LIGHT[2]);

  return nativeImage.createFromBuffer(buffer, { width: size, height: size, scaleFactor: 1.0 });
}

/**
 * 获取托盘图标（16x16）
 * 优先使用程序化生成，确保颜色正确
 */
export function getTrayIcon(): NativeImage {
  const icon = createClipboardIcon(32).resize({ width: 16, height: 16 });
  // 外部 PNG 文件作为备用（如果不存在或损坏，用生成的）
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  try {
    if (fs.existsSync(iconPath)) {
      const fileIcon = nativeImage.createFromPath(iconPath);
      if (!fileIcon.isEmpty()) return fileIcon.resize({ width: 16, height: 16 });
    }
  } catch { /* 忽略 */ }
  return icon;
}

/**
 * 获取应用窗口/任务栏图标（256x256）
 * 优先使用程序化生成，确保颜色正确
 */
export function getAppIcon(): NativeImage {
  const icon = createClipboardIcon(256);
  const iconPath = path.join(__dirname, '../../assets/icon.png');
  try {
    if (fs.existsSync(iconPath)) {
      const fileIcon = nativeImage.createFromPath(iconPath);
      if (!fileIcon.isEmpty()) return fileIcon;
    }
  } catch { /* 忽略 */ }
  return icon;
}
