import { getWrappedDb } from './database';
import * as fs from 'fs';
import * as path from 'path';

let cleanupInterval: NodeJS.Timeout | null = null;

function cleanupExpiredItems(): void {
  const db = getWrappedDb();
  if (!db) return;

  try {
    // 获取保留天数设置
    const settingRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('retentionDays') as any;
    const retentionDays = settingRow ? parseInt(settingRow.value, 10) : 7;
    const cutoffTime = Date.now() - retentionDays * 24 * 60 * 60 * 1000;

    // 查找过期的图片记录（用于删除图片文件）
    const expiredImages = db.prepare(
      "SELECT id, image_path FROM clipboard_items WHERE type = 'image' AND created_at < ? AND is_pinned = 0"
    ).all(cutoffTime) as any[];

    for (const item of expiredImages) {
      if (item.image_path) {
        // 删除图片文件（包括可能的缩略图）
        try {
          if (fs.existsSync(item.image_path)) {
            fs.unlinkSync(item.image_path);
          }
          const thumbPath = item.image_path.replace(/\.png$/, '_thumb.png');
          if (fs.existsSync(thumbPath)) {
            fs.unlinkSync(thumbPath);
          }
        } catch {
          // 文件可能已被删除，忽略
        }
      }
    }

    // 删除过期数据库记录
    db.prepare('DELETE FROM clipboard_items WHERE created_at < ? AND is_pinned = 0').run(cutoffTime);
    console.log('过期数据清理完成');
  } catch (err) {
    console.error('清理过期数据失败:', err);
  }
}

export function startCleanupScheduler(): void {
  // 启动时立即执行一次清理
  cleanupExpiredItems();
  // 每一小时执行一次清理
  cleanupInterval = setInterval(cleanupExpiredItems, 60 * 60 * 1000);
}

export function stopCleanupScheduler(): void {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
    cleanupInterval = null;
  }
}
