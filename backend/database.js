const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'inventory_database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON;');

// Initialize database tables
function initDb() {
  db.serialize(() => {
    // 1. Questions Table
    db.run(`
      CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        type TEXT CHECK(type IN ('qa', 'mcq', 'fill_blank')) NOT NULL DEFAULT 'qa',
        answer TEXT NOT NULL,
        options TEXT,
        emoji TEXT DEFAULT '💡',
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Bunches Table
    db.run(`
      CREATE TABLE IF NOT EXISTS bunches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        color TEXT DEFAULT '#E06D53',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Bunch Items Junction Table
    db.run(`
      CREATE TABLE IF NOT EXISTS bunch_items (
        bunch_id INTEGER NOT NULL,
        question_id INTEGER NOT NULL,
        PRIMARY KEY (bunch_id, question_id),
        FOREIGN KEY (bunch_id) REFERENCES bunches(id) ON DELETE CASCADE,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      )
    `);

    // 4. Attempts Table
    db.run(`
      CREATE TABLE IF NOT EXISTS attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question_id INTEGER NOT NULL,
        is_correct INTEGER NOT NULL CHECK(is_correct IN (0, 1)),
        attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      )
    `);

    // 5. Focus Stars / Sessions Table
    db.run(`
      CREATE TABLE IF NOT EXISTS focus_stars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        duration_minutes INTEGER NOT NULL,
        stars_earned INTEGER NOT NULL DEFAULT 1,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });
}

initDb();

module.exports = db;
