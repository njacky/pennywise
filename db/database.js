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

function updateWallet(userId, oldName, newName) {
    getDb().prepare(
        'UPDATE wallets SET name = ? WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).run(newName, userId, oldName);
    
    // Update juga di tabel transaksi agar konsisten
    getDb().prepare(
        'UPDATE transactions SET wallet = ? WHERE user_id = ? AND LOWER(wallet) = LOWER(?)'
    ).run(newName, userId, oldName);
}

function deleteWallet(userId, name) {
    getDb().prepare(
        'DELETE FROM wallets WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).run(userId, name);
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

function updateCategory(userId, oldName, newName) {
    getDb().prepare(
        'UPDATE categories SET name = ? WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).run(newName, userId, oldName);
    
    // Update juga di tabel transaksi agar konsisten
    getDb().prepare(
        'UPDATE transactions SET category = ? WHERE user_id = ? AND LOWER(category) = LOWER(?)'
    ).run(newName, userId, oldName);
    
    // Update juga di tabel budgets
    getDb().prepare(
        'UPDATE budgets SET category = ? WHERE user_id = ? AND LOWER(category) = LOWER(?)'
    ).run(newName, userId, oldName);
}

function deleteCategory(userId, name) {
    getDb().prepare(
        'DELETE FROM categories WHERE user_id = ? AND LOWER(name) = LOWER(?)'
    ).run(userId, name);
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
// BUDGET OPERATIONS
// ============================================

function setBudget(userId, category, amount) {
    const month = new Date().toISOString().slice(0, 7); // YYYY-MM
    getDb().prepare(`
        INSERT INTO budgets (user_id, category, amount, month)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, category, month) DO UPDATE SET amount = ?
    `).run(userId, category, amount, month, amount);
}

function getBudgetStatus(userId) {
    const month = new Date().toISOString().slice(0, 7); // YYYY-MM
    
    // Get all budgets for this month
    const budgets = getDb().prepare(
        'SELECT category, amount FROM budgets WHERE user_id = ? AND month = ?'
    ).all(userId, month);
    
    // Get spending per category for this month
    const spending = getDb().prepare(`
        SELECT category, SUM(amount) as spent 
        FROM transactions 
        WHERE user_id = ? 
          AND type = 'keluar' 
          AND strftime('%Y-%m', created_at) = ?
        GROUP BY category
    `).all(userId, month);
    
    const spendingMap = {};
    spending.forEach(s => {
        spendingMap[s.category.toLowerCase()] = s.spent;
    });
    
    return budgets.map(b => {
        const spent = spendingMap[b.category.toLowerCase()] || 0;
        return {
            category: b.category,
            budget: b.amount,
            spent: spent,
            remaining: b.amount - spent
        };
    });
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
    updateWallet,
    deleteWallet,
    // Categories
    createCategory,
    getCategory,
    getAllCategories,
    updateCategory,
    deleteCategory,
    // Transactions
    addTransaction,
    getRecentTransactions,
    getTotalBalance,
    getMonthlySpending,
    getMonthlyIncome,
    // Budgets
    setBudget,
    getBudgetStatus,
};
