const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let db;

async function initDatabase() {
    const dbPath = path.resolve(__dirname, 'pennywise.db');
    
    db = await open({
        filename: dbPath,
        driver: sqlite3.Database
    });

    // Create transactions table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT NOT NULL CHECK(type IN ('masuk', 'keluar')),
            amount INTEGER NOT NULL,
            description TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    console.log('Database initialized.');
    return db;
}

function getDatabase() {
    if (!db) {
        throw new Error("Database is not initialized yet!");
    }
    return db;
}

module.exports = {
    initDatabase,
    getDatabase
};
