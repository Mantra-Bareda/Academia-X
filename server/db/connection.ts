import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { SCHEMA_SQL } from './schemaSql';

dotenv.config();

let dbInstance: any = null;

export function isCloudflareWorker(): boolean {
  return typeof (globalThis as any).WebSocketPair !== 'undefined' || Boolean((globalThis as any).__IS_CF_WORKER__);
}

export function setExternalDb(externalDb: any): void {
  dbInstance = externalDb;
}

export function resolveDbPath(): string {
  const envUrl = process.env.DATABASE_URL || 'sqlite:./data/academia_x.db';
  const cleanPath = envUrl.replace(/^sqlite:/, '').trim();
  const absolutePath = path.isAbsolute(cleanPath)
    ? cleanPath
    : path.resolve(process.cwd(), cleanPath);
  return absolutePath;
}

export function getDb(): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDbPath();
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('synchronous = NORMAL');

  // Ensure dynamic columns and tables for staff privileges & resume audits exist
  try {
    const userCols = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
    const userColNames = new Set(userCols.map((c) => c.name));
    if (!userColNames.has('permissions_json')) {
      db.exec("ALTER TABLE users ADD COLUMN permissions_json TEXT DEFAULT '[]'");
    }
    if (!userColNames.has('designation')) {
      db.exec("ALTER TABLE users ADD COLUMN designation TEXT DEFAULT ''");
    }

    db.exec(`
      CREATE TABLE IF NOT EXISTS student_resume_audits (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        audit_date TEXT NOT NULL,
        design_score REAL NOT NULL,
        content_score REAL NOT NULL,
        composite_score REAL NOT NULL,
        design_analysis_json TEXT NOT NULL,
        content_analysis_json TEXT NOT NULL,
        suggestions_json TEXT NOT NULL,
        raw_resume_text TEXT,
        file_name TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_resume_audit_date ON student_resume_audits(student_id, audit_date);
    `);
  } catch (err) {
    // Already migrated
  }

  dbInstance = db;
  return dbInstance;
}

export function initDb(schemaPath?: string): any {
  const db = getDb();
  const potentialPaths = [
    schemaPath,
    typeof __dirname !== 'undefined' ? path.resolve(__dirname, 'schema.sql') : '',
    path.resolve(process.cwd(), 'server/db/schema.sql'),
    typeof __dirname !== 'undefined' ? path.resolve(__dirname, '../../../server/db/schema.sql') : '',
  ].filter((p): p is string => Boolean(p));

  const resolvedSchemaPath = potentialPaths.find((p) => {
    try {
      return fs.existsSync(p);
    } catch {
      return false;
    }
  });

  if (resolvedSchemaPath) {
    const schemaSql = fs.readFileSync(resolvedSchemaPath, 'utf-8');
    db.exec(schemaSql);
  } else if (SCHEMA_SQL) {
    db.exec(SCHEMA_SQL);
  } else {
    throw new Error(`Schema file not found. Checked: ${potentialPaths.join(', ')}`);
  }

  try {
    const userCols = db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>;
    const userColNames = new Set(userCols.map((c) => c.name));
    if (!userColNames.has('permissions_json')) {
      db.exec("ALTER TABLE users ADD COLUMN permissions_json TEXT DEFAULT '[]'");
    }
    if (!userColNames.has('designation')) {
      db.exec("ALTER TABLE users ADD COLUMN designation TEXT DEFAULT ''");
    }
    db.exec(`
      CREATE TABLE IF NOT EXISTS student_resume_audits (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        audit_date TEXT NOT NULL,
        design_score REAL NOT NULL,
        content_score REAL NOT NULL,
        composite_score REAL NOT NULL,
        design_analysis_json TEXT NOT NULL,
        content_analysis_json TEXT NOT NULL,
        suggestions_json TEXT NOT NULL,
        raw_resume_text TEXT,
        file_name TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_resume_audit_date ON student_resume_audits(student_id, audit_date);
    `);
  } catch {
    // Already migrated
  }

  return db;
}

export function closeDb(): void {
  if (dbInstance && dbInstance.open) {
    dbInstance.close();
    dbInstance = null;
  }
}

export default getDb;
