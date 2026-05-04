const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

let db = null;

/**
 * Inisialisasi koneksi database dan jalankan schema
 */
function initDatabase(dbPath) {
    db = new Database(dbPath);

    // Optimasi performa
    db.pragma('journal_mode = WAL');
    db.pragma('busy_timeout = 5000');
    db.pragma('synchronous = NORMAL');
    db.pragma('foreign_keys = ON');

    // Jalankan schema SQL
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    db.exec(schema);

    console.log('✅ Database berhasil diinisialisasi');
    return db;
}

/**
 * Dapatkan instance database
 */
function getDb() {
    if (!db) throw new Error('Database belum diinisialisasi!');
    return db;
}

// ============================================
// USER OPERATIONS
// ============================================

function findUser(telegramId) {
    return getDb().prepare('SELECT * FROM users WHERE telegram_id = ?').get(telegramId);
}

function createUser(telegramId, username, firstName) {
    const stmt = getDb().prepare(
        'INSERT OR IGNORE INTO users (telegram_id, username, first_name) VALUES (?, ?, ?)'
    );
    stmt.run(telegramId, username, firstName);
    return findUser(telegramId);
}

function verifyUser(telegramId) {
    getDb().prepare(
        'UPDATE users SET is_verified = 1, updated_at = datetime(\'now\', \'localtime\') WHERE telegram_id = ?'
    ).run(telegramId);
}

// ============================================
// WALLET OPERATIONS
// ============================================

function createWallet(userId, name) {
    getDb().prepare(
        'INSERT OR IGNORE INTO wallets (user_id, name, balance) VALUES (?, ?, 0)'
    ).run(userId, name);
}

function getWallet(userId, name) {
    return getDb().prepare(
        'SELECT * FROM wallets WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).get(userId, name);
}

function getAllWallets(userId) {
    return getDb().prepare(
        'SELECT * FROM wallets WHERE user_id = ? ORDER BY name'
    ).all(userId);
}

function updateWalletBalance(userId, walletName, amount) {
    getDb().prepare(
        'UPDATE wallets SET balance = balance + ? WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).run(amount, userId, walletName);
}

// ============================================
// CATEGORY OPERATIONS
// ============================================

function createCategory(userId, name, type = 'both') {
    getDb().prepare(
        'INSERT OR IGNORE INTO categories (user_id, name, type) VALUES (?, ?, ?)'
    ).run(userId, name, type);
}

function getCategory(userId, name) {
    return getDb().prepare(
        'SELECT * FROM categories WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).get(userId, name);
}

function getAllCategories(userId) {
    return getDb().prepare(
        'SELECT * FROM categories WHERE user_id = ? ORDER BY name'
    ).all(userId);
}

// ============================================
// TRANSACTION OPERATIONS
// ============================================

/**
 * Tambahkan transaksi baru (masuk/keluar)
 * Otomatis update saldo dompet
 */
const addTransaction = function (userId, type, amount, category, wallet, description) {
    const db = getDb();
    const txn = db.transaction(() => {
        // Insert transaksi
        db.prepare(
            'INSERT INTO transactions (user_id, type, amount, category, wallet, description) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(userId, type, amount, category, wallet, description);

        // Update saldo dompet
        const balanceChange = type === 'masuk' ? amount : -amount;
        db.prepare(
            'UPDATE wallets SET balance = balance + ? WHERE user_id = ? AND LOWER(name) = LOWER(?)'
        ).run(balanceChange, userId, wallet);

        // Auto-create kategori jika belum ada
        db.prepare(
            'INSERT OR IGNORE INTO categories (user_id, name, type) VALUES (?, ?, ?)'
        ).run(userId, category, type === 'masuk' ? 'masuk' : 'keluar');
    });

    txn();
};

function getRecentTransactions(userId, limit = 10) {
    return getDb().prepare(
        'SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?'
    ).all(userId, limit);
}

function getTotalBalance(userId) {
    const result = getDb().prepare(
        'SELECT COALESCE(SUM(balance), 0) as total FROM wallets WHERE user_id = ?'
    ).get(userId);
    return result.total;
}

function getMonthlySpending(userId) {
    const result = getDb().prepare(`
        SELECT COALESCE(SUM(amount), 0) as total
        FROM transactions
        WHERE user_id = ?
          AND type = 'keluar'
          AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now', 'localtime')
    `).get(userId);
    return result.total;
}

function getMonthlyIncome(userId) {
    const result = getDb().prepare(`
        SELECT COALESCE(SUM(amount), 0) as total
        FROM transactions
        WHERE user_id = ?
          AND type = 'masuk'
          AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now', 'localtime')
    `).get(userId);
    return result.total;
}

// ============================================
// EXPORTS
// ============================================

module.exports = {
    initDatabase,
    getDb,
    // Users
    findUser,
    createUser,
    verifyUser,
    // Wallets
    createWallet,
    getWallet,
    getAllWallets,
    updateWalletBalance,
    // Categories
    createCategory,
    getCategory,
    getAllCategories,
    // Transactions
    addTransaction,
    getRecentTransactions,
    getTotalBalance,
    getMonthlySpending,
    getMonthlyIncome,
};
