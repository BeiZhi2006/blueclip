import { clipboard, nativeImage } from 'electron';
import { getWrappedDb, getImagesDir } from './database';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';
import { getMainWindow } from './main';

let monitorInterval: NodeJS.Timeout | null = null;
let lastTextContent: string = '';
let lastImageHash: string = '';

// 计算图片的简单哈希用于去重
function getImageHash(img: Electron.NativeImage): string {
  const size = img.getSize();
  const buffer = img.toPNG();
  // 使用图片尺寸 + 前100字节做简单去重
  const head = buffer.slice(0, 100).toString('hex');
  return `${size.width}x${size.height}_${head}`;
}

// 生成缩略图
function createThumbnail(imagePath: string, maxSize: number = 200): string | null {
  try {
    const sharp = require('sharp');
    const thumbnailPath = imagePath.replace(/\.png$/, '_thumb.png');
    sharp(imagePath)
      .resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true })
      .png({ quality: 80 })
      .toFile(thumbnailPath);
    return thumbnailPath;
  } catch {
    // 如果没有 sharp，直接返回原图路径作为缩略图
    return imagePath;
  }
}

// 保存图片到本地
function saveImage(img: Electron.NativeImage): { imagePath: string; thumbnailPath: string } | null {
  try {
    const imagesDir = getImagesDir();
    const fileName = `${uuidv4()}.png`;
    const imagePath = path.join(imagesDir, fileName);

    const pngBuffer = img.toPNG();
    fs.writeFileSync(imagePath, pngBuffer);

    // 生成缩略图（不使用 sharp 以避免依赖问题，存储原路径）
    const thumbnailPath = imagePath;

    return { imagePath, thumbnailPath };
  } catch (err) {
    console.error('保存图片失败:', err);
    return null;
  }
}

// 检查剪贴板变化
function checkClipboard(): void {
  const db = getWrappedDb();
  if (!db) return;

  try {
    // 检查图片
    const image = clipboard.readImage();
    if (!image.isEmpty()) {
      const imageHash = getImageHash(image);
      if (imageHash !== lastImageHash) {
        lastImageHash = imageHash;
        const saved = saveImage(image);
        if (saved) {
          const id = uuidv4();
          db.prepare(`
            INSERT INTO clipboard_items (id, type, content, image_path, thumbnail_path, created_at, is_pinned)
            VALUES (?, ?, ?, ?, ?, ?, 0)
          `).run(id, 'image', null, saved.imagePath, saved.thumbnailPath, Date.now());
          notifyRenderer();
        }
      }
    }

    // 检查文本
    const text = clipboard.readText();
    if (text && text !== lastTextContent) {
      lastTextContent = text;
      // 避免重复记录相同内容（短时间去重）
      const recent = db.prepare(
        'SELECT content FROM clipboard_items WHERE type = ? AND created_at > ? ORDER BY created_at DESC LIMIT 1'
      ).get('text', Date.now() - 2000) as any;

      if (!recent || recent.content !== text) {
        const id = uuidv4();
        db.prepare(`
          INSERT INTO clipboard_items (id, type, content, image_path, thumbnail_path, created_at, is_pinned)
          VALUES (?, ?, ?, ?, ?, ?, 0)
        `).run(id, 'text', text, null, null, Date.now());
        notifyRenderer();
      }
    }
  } catch (err) {
    // 剪贴板可能被其他进程占用，忽略错误
  }
}

// 通知渲染进程有新内容
function notifyRenderer(): void {
  const win = getMainWindow();
  if (win && !win.isDestroyed()) {
    win.webContents.send('clipboard:updated');
  }
}

export function startClipboardMonitor(): void {
  lastTextContent = clipboard.readText() || '';
  const img = clipboard.readImage();
  if (!img.isEmpty()) {
    lastImageHash = getImageHash(img);
  }
  // 每 500ms 检查一次剪贴板
  monitorInterval = setInterval(checkClipboard, 500);
  console.log('剪贴板监听已启动');
}

export function stopClipboardMonitor(): void {
  if (monitorInterval) {
    clearInterval(monitorInterval);
    monitorInterval = null;
  }
}
