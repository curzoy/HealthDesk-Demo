import { getDB } from './db';
import bcrypt from 'bcryptjs';

export async function initDatabase() {
  const db = await getDB();

  // Create tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      two_factor_enabled INTEGER DEFAULT 0,
      two_factor_secret TEXT DEFAULT '',
      license_expires_at TEXT,
      profile_photo TEXT
    );

    CREATE TABLE IF NOT EXISTS nurses (
      id TEXT PRIMARY KEY,
      doctor_id TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      two_factor_enabled INTEGER DEFAULT 0,
      two_factor_secret TEXT DEFAULT '',
      profile_photo TEXT,
      FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      doctor_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      gender TEXT,
      birth_date TEXT,
      field TEXT,
      blood_type TEXT,
      smoking INTEGER DEFAULT 0,
      address TEXT,
      photos TEXT DEFAULT '[]',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      date TEXT NOT NULL,
      current_stage TEXT DEFAULT 'vital',
      consultation_fee REAL NOT NULL DEFAULT 0.0,
      
      -- Vital Stage
      vital_height REAL,
      vital_weight REAL,
      vital_blood_pressure TEXT,
      vital_pulse REAL,
      vital_temperature REAL,
      vital_oxygen_rate REAL,
      
      -- Medical History Stage
      history_chief_complain TEXT,
      history_present_illness TEXT,
      history_physical_examination TEXT,
      history_pmh TEXT,
      history_psh TEXT,
      history_dh TEXT,
      history_family_history TEXT,
      history_social_history TEXT,
      
      -- Investigation Stage
      investigation_lab_tests TEXT DEFAULT '[]',
      investigation_notes TEXT,
      investigation_images TEXT DEFAULT '[]',
      
      -- Diagnosis/Treatment Stage
      diagnosis_treatment_diagnosis TEXT,
      diagnosis_treatment_medications TEXT DEFAULT '[]',
      
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      doctor_id TEXT UNIQUE NOT NULL,
      consultation_fee REAL NOT NULL DEFAULT 15000.0,
      FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed default doctor if doctors table is empty
  const docCountRow = await db.prepare('SELECT COUNT(*) as count FROM doctors').first();
  if (docCountRow && docCountRow.count === 0) {
    console.log('Seeding default doctor...');
    const doctorId = 'default-doctor-uuid-1111';
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    const oneYearLater = new Date();
    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
    const licenseExpiresAt = oneYearLater.toISOString();

    await db.prepare(`
      INSERT INTO doctors (id, username, password_hash, two_factor_enabled, two_factor_secret, license_expires_at, profile_photo)
      VALUES (?, ?, ?, 0, '', ?, '')
    `).bind(doctorId, 'admin', passwordHash, licenseExpiresAt).run();

    await db.prepare(`
      INSERT INTO settings (id, doctor_id, consultation_fee)
      VALUES (?, ?, 15000.0)
    `).bind('default-settings-uuid', doctorId).run();

    await db.prepare(`
      INSERT INTO activity_logs (id, type, name, description)
      VALUES (?, 'settings', 'System', 'Initial default doctor account seeded successfully.')
    `).bind('init-log-uuid-1', doctorId).run();

    console.log('Default doctor account seeded: admin / admin123');
  }
}
