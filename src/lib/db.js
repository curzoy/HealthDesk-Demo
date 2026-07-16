// Database abstraction layer
// - In Cloudflare Workers (production): uses D1 via env bindings
// - In local dev (Node.js): uses better-sqlite3 with a D1-compatible interface

/**
 * Returns a D1-compatible database instance.
 * In Workers: returns the real D1 binding.
 * In local dev: wraps better-sqlite3 with a D1-compatible interface.
 */
export async function getDB(env) {
  // 1. If env.DB is passed directly (from OpenNext/Workers request context)
  if (env?.DB) {
    return env.DB;
  }

  // 2. Fallback to local SQLite using better-sqlite3 in Node.js environment
  const Database = require('better-sqlite3');
  const path = require('path');
  const dbPath = path.join(process.cwd(), 'local.db');
  const localDb = new Database(dbPath);

  // Implement the D1-compatible interface around better-sqlite3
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

  const dbInstance = new MockD1Database(localDb);

  // Auto-initialize tables on first use
  try {
    const { initDatabase } = require('./init-db');
    await initDatabase(dbInstance);
  } catch (err) {
    console.error('Error auto-initializing database:', err);
  }

  return dbInstance;
}
