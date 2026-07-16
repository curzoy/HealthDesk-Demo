import { getDB } from './db';

export async function createActivityLog(type, name, description) {
  try {
    const db = await getDB();
    const id = `log-${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const dateStr = new Date().toISOString();
    await db.prepare(`
      INSERT INTO activity_logs (id, type, name, description, date)
      VALUES (?, ?, ?, ?, ?)
    `).bind(id, type, name, description, dateStr).run();
  } catch (err) {
    console.error('Failed to write activity log:', err);
  }
}
