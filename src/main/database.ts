import * as path from 'path';
import { app } from 'electron';
import * as fs from 'fs';
import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';

let db: SqlJsDatabase | null = null;
let dbPath: string = '';

// 数据库文件和数据目录放在用户 AppData 下
function getDataDir(): string {
  const userDataPath = app.getPath('userData');
  const dataDir = path.join(userDataPath, 'BlueClipData');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return dataDir;
}

export function getImagesDir(): string {
  const imagesDir = path.join(getDataDir(), 'images');
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }
  return imagesDir;
}

// 保存数据库到磁盘
function saveDatabase(): void {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error('保存数据库失败:', err);
  }
}

// 定期自动保存（每30秒）
let autoSaveInterval: NodeJS.Timeout | null = null;

export async function initDatabase(): Promise<void> {
  const dataDir = getDataDir();
  dbPath = path.join(dataDir, 'blueclip.db');

  // 初始化 sql.js（处理开发/打包环境的 WASM 路径）
  const wasmPath = path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
  const SQL = await initSqlJs({
    locateFile: (file: string) => wasmPath,
  });

  // 尝试从磁盘加载已有数据库
  if (fs.existsSync(dbPath)) {
    try {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } catch {
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
  }

  // 创建剪贴板记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS clipboard_items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('text', 'image')),
      content TEXT,
      image_path TEXT,
      thumbnail_path TEXT,
      created_at INTEGER NOT NULL,
      is_pinned INTEGER DEFAULT 0
    )
  `);

  // 创建设置表
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);

  // 创建索引加速查询
  db.run(`CREATE INDEX IF NOT EXISTS idx_clipboard_created_at ON clipboard_items(created_at DESC)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_clipboard_is_pinned ON clipboard_items(is_pinned)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_clipboard_type ON clipboard_items(type)`);

  // 插入默认设置
  db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('retentionDays', '7')`);
  db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('autoStart', 'true')`);

  // 立即保存
  saveDatabase();

  // 定期自动保存
  autoSaveInterval = setInterval(saveDatabase, 30000);
}

export function getDatabase(): SqlJsDatabase | null {
  return db;
}

export function saveDbNow(): void {
  saveDatabase();
}

export function closeDatabase(): void {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
    autoSaveInterval = null;
  }
  saveDatabase();
  if (db) {
    db.close();
    db = null;
  }
}

// ====== sql.js 适配层：提供与 better-sqlite3 类似的 API ======

interface StatementLike {
  all: (...params: any[]) => any[];
  get: (...params: any[]) => any | undefined;
  run: (...params: any[]) => void;
}

class SqlJsStatement implements StatementLike {
  private sql: string;

  constructor(sql: string) {
    this.sql = sql;
  }

  all(...params: any[]): any[] {
    if (!db) return [];
    try {
      const stmt = db.prepare(this.sql);
      if (params.length > 0) {
        stmt.bind(params);
      }
      const results: any[] = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    } catch (err) {
      console.error('SQL query error:', err, this.sql);
      return [];
    }
  }

  get(...params: any[]): any | undefined {
    if (!db) return undefined;
    try {
      const stmt = db.prepare(this.sql);
      if (params.length > 0) {
        stmt.bind(params);
      }
      let result: any = undefined;
      if (stmt.step()) {
        result = stmt.getAsObject();
      }
      stmt.free();
      return result;
    } catch (err) {
      console.error('SQL query error:', err, this.sql);
      return undefined;
    }
  }

  run(...params: any[]): void {
    if (!db) return;
    try {
      if (params.length > 0) {
        db.run(this.sql, params);
      } else {
        db.run(this.sql);
      }
      saveDbNow();
    } catch (err) {
      console.error('SQL run error:', err, this.sql);
    }
  }
}

// 包装后的数据库对象，提供 .prepare() 方法
export interface WrappedDatabase {
  prepare: (sql: string) => StatementLike;
}

export function getWrappedDb(): WrappedDatabase | null {
  if (!db) return null;
  return {
    prepare: (sql: string) => new SqlJsStatement(sql),
  };
}
