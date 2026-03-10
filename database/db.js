import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let db = null;
const dbPath = join(__dirname, 'transport.db');

// Initialize SQL.js database
const initDB = async () => {
  const SQL = await initSqlJs();
  
  // Try to load existing database
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }
  
  // Initialize schema
  initSchema();
  saveDB();
  
  return db;
};

// Save database to file
const saveDB = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
};

// Initialize database schema
const initSchema = () => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Routes table
  db.run(`
    CREATE TABLE IF NOT EXISTS routes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_number TEXT NOT NULL,
      route_name TEXT NOT NULL,
      start_point TEXT NOT NULL,
      end_point TEXT NOT NULL,
      distance_km REAL,
      avg_duration_min INTEGER,
      safety_rating REAL DEFAULT 4.0,
      women_safe_rating REAL DEFAULT 4.0,
      is_monitored INTEGER DEFAULT 0,
      fare_pkr REAL,
      crowd_level TEXT DEFAULT 'medium',
      peak_hours TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Vehicles table
  db.run(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_number TEXT UNIQUE NOT NULL,
      route_id INTEGER,
      vehicle_type TEXT NOT NULL,
      capacity INTEGER,
      current_lat REAL,
      current_lng REAL,
      status TEXT DEFAULT 'active',
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Emergency alerts table
  db.run(`
    CREATE TABLE IF NOT EXISTS emergency_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      location_lat REAL,
      location_lng REAL,
      alert_type TEXT,
      description TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Carbon tracking table
  db.run(`
    CREATE TABLE IF NOT EXISTS carbon_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      route_id INTEGER,
      distance_km REAL,
      carbon_saved_kg REAL,
      transport_mode TEXT,
      trip_date DATE DEFAULT (date('now')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Chat history table
  db.run(`
    CREATE TABLE IF NOT EXISTS chat_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      message TEXT NOT NULL,
      response TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Crowd tracking table
  db.run(`
    CREATE TABLE IF NOT EXISTS crowd_tracking (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_id INTEGER,
      vehicle_id INTEGER,
      crowd_level TEXT NOT NULL,
      passenger_count INTEGER,
      capacity_percentage REAL,
      recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // User preferences table
  db.run(`
    CREATE TABLE IF NOT EXISTS user_preferences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      enable_women_safe_mode INTEGER DEFAULT 0,
      preferred_language TEXT DEFAULT 'en',
      notification_enabled INTEGER DEFAULT 1,
      offline_routes TEXT,
      emergency_contact TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Demand heatmap data
  db.run(`
    CREATE TABLE IF NOT EXISTS demand_heatmap (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      location_lat REAL,
      location_lng REAL,
      demand_count INTEGER DEFAULT 1,
      time_slot TEXT,
      date DATE DEFAULT (date('now')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Favorite routes
  db.run(`
    CREATE TABLE IF NOT EXISTS favorite_routes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      route_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, route_id)
    )
  `);

  // Travel history
  db.run(`
    CREATE TABLE IF NOT EXISTS travel_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      route_id INTEGER,
      start_location TEXT,
      end_location TEXT,
      travel_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      fare_paid REAL
    )
  `);

  console.log('✅ Database schema initialized');
};

// Query helper function
export const query = (sql, params = []) => {
  try {
    if (!db) {
      throw new Error('Database not initialized');
    }

    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      stmt.free();
      return { rows };
    } else if (sql.trim().toUpperCase().startsWith('INSERT')) {
      db.run(sql, params);
      const lastId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];
      saveDB();
      return { rows: [{ id: lastId }] };
    } else {
      db.run(sql, params);
      saveDB();
      return { rows: [{ changes: 1 }] };
    }
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Initialize database on import
await initDB();

export default db;
