/**
 * Cloudflare Durable Object SQLite Adapter (better-sqlite3 compatible synchronous shim)
 * Also exported as a stub module for `better-sqlite3` alias in wrangler.toml.
 */

export function createDurableObjectSqliteAdapter(sqlStorage: any, ctxStorage?: any): any {
  const execMultiStatement = (sqlText: string) => {
    const trimmed = sqlText.trim();
    if (!trimmed) return;
    // Durable Object sql.exec accepts multiple semicolon-separated statements directly
    sqlStorage.exec(trimmed);
  };

  const adapter: any = {
    open: true,

    prepare(sql: string) {
      return {
        get(...params: any[]) {
          const cursor = params.length > 0 ? sqlStorage.exec(sql, ...params) : sqlStorage.exec(sql);
          const rows = cursor.toArray();
          return rows.length > 0 ? rows[0] : undefined;
        },
        all(...params: any[]) {
          const cursor = params.length > 0 ? sqlStorage.exec(sql, ...params) : sqlStorage.exec(sql);
          return cursor.toArray();
        },
        run(...params: any[]) {
          const cursor = params.length > 0 ? sqlStorage.exec(sql, ...params) : sqlStorage.exec(sql);
          return {
            changes: cursor.rowsWritten ?? 0,
            lastInsertRowid: 0,
          };
        },
      };
    },

    exec(sql: string) {
      execMultiStatement(sql);
      return adapter;
    },

    pragma(pragmaStr: string) {
      const clean = pragmaStr.trim();
      const lower = clean.toLowerCase();
      if (lower.startsWith('journal_mode') || lower.startsWith('synchronous')) {
        return [];
      }
      try {
        const cursor = sqlStorage.exec(`PRAGMA ${clean}`);
        return cursor.toArray();
      } catch {
        return [];
      }
    },

    transaction<T extends (...args: any[]) => any>(fn: T): T {
      return ((...args: any[]) => {
        if (ctxStorage && typeof ctxStorage.transactionSync === 'function') {
          return ctxStorage.transactionSync(() => fn(...args));
        }
        return fn(...args);
      }) as T;
    },

    close() {
      adapter.open = false;
    },
  };

  return adapter;
}

export default class WorkerSqliteStub {
  constructor() {
    throw new Error('Native better-sqlite3 is disabled in Cloudflare Workers; Durable Object SQLite adapter is used.');
  }
}
