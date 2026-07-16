import { getRequestContext } from '@cloudflare/next-on-pages';

let dbInstance = null;

export async function getDB() {
  if (dbInstance) return dbInstance;

  if (process.env.NEXT_RUNTIME === 'edge') {
    // 1. Edge runtime context using Cloudflare D1
    try {
      const context = getRequestContext();
      if (context && context.env && context.env.DB) {
        dbInstance = context.env.DB;
        return dbInstance;
      }
    } catch (e) {
      console.error('Failed to get Cloudflare D1 database:', e);
    }
    throw new Error('D1 Database not available in Edge runtime context');
  } else {
    // 2. Fallback to local SQLite using better-sqlite3 in Node.js environment
    const Database = require('better-sqlite3');
    const path = require('path');
    const dbPath = path.join(process.cwd(), 'local.db');
    const localDb = new Database(dbPath);

    // Implement the mock D1 interface around better-sqlite3
    class MockD1Statement {
      constructor(stmt, params = []) {
        this.stmt = stmt;
        this.params = params;
      }

      bind(...params) {
        const safeParams = params.map(p => p === undefined ? null : p);
        return new MockD1Statement(this.stmt, [...this.params, ...safeParams]);
      }

      async all() {
        try {
          const results = this.stmt.all(...this.params);
          return { results };
        } catch (err) {
          console.error('SQLite execution error in all():', err, 'SQL:', this.stmt.source);
          throw err;
        }
      }

      async run() {
        try {
          const info = this.stmt.run(...this.params);
          return {
            success: true,
            meta: {
              changes: info.changes,
              last_row_id: info.lastInsertRowid
            }
          };
        } catch (err) {
          console.error('SQLite execution error in run():', err, 'SQL:', this.stmt.source);
          throw err;
        }
      }

      async first(colName) {
        try {
          const row = this.stmt.get(...this.params);
          if (!row) return null;
          if (colName) return row[colName];
          return row;
        } catch (err) {
          console.error('SQLite execution error in first():', err, 'SQL:', this.stmt.source);
          throw err;
        }
      }
    }

    class MockD1Database {
      constructor(db) {
        this.db = db;
      }

      prepare(sql) {
        const stmt = this.db.prepare(sql);
        return new MockD1Statement(stmt);
      }

      async exec(sql) {
        try {
          this.db.exec(sql);
          return { success: true };
        } catch (err) {
          console.error('SQLite execution error in exec():', err, 'SQL:', sql);
          throw err;
        }
      }
    }

    dbInstance = new MockD1Database(localDb);

    // Auto-initialize tables
    try {
      const { initDatabase } = require('./init-db');
      await initDatabase();
    } catch (err) {
      console.error('Error auto-initializing database:', err);
    }

    return dbInstance;
  }
}
