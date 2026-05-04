-- ============================================
-- PENNYWISE DATABASE SCHEMA
-- Bot Telegram Pencatat Keuangan Pribadi
-- ============================================

-- ============================================
-- FASE 1: CORE TABLES
-- ============================================

-- Tabel pengguna
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id INTEGER UNIQUE NOT NULL,
    username TEXT,
    first_name TEXT,
    is_verified INTEGER DEFAULT 0,          -- 0 = belum CAPTCHA, 1 = sudah
    spending_limit REAL DEFAULT 1500000,    -- limit pengeluaran bulanan (default Rp1.500.000)
    total_points INTEGER DEFAULT 0,         -- total poin hemat
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- Tabel dompet digital / rekening
CREATE TABLE IF NOT EXISTS wallets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    balance REAL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, name)
);

-- Tabel kategori transaksi
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    type TEXT DEFAULT 'both',               -- 'masuk', 'keluar', atau 'both'
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, name)
);

-- Tabel transaksi
CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL,                      -- 'masuk' atau 'keluar'
    amount REAL NOT NULL,
    category TEXT,
    wallet TEXT,
    description TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- FASE 3: BUDGET TRACKING
-- ============================================

CREATE TABLE IF NOT EXISTS budgets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    month TEXT NOT NULL,                     -- Format: '2026-05'
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, category, month)
);

-- ============================================
-- FASE 3: TAGIHAN & KEWAJIBAN
-- ============================================

CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    amount REAL NOT NULL,
    due_date INTEGER NOT NULL,              -- Tanggal jatuh tempo (1-31)
    is_paid INTEGER DEFAULT 0,
    paid_at TEXT,
    wallet TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- FASE 5: SAVING POINTS & REWARDS
-- ============================================

CREATE TABLE IF NOT EXISTS points_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    month TEXT NOT NULL,                     -- Format: '2026-05'
    total_spending REAL NOT NULL,
    points_earned INTEGER NOT NULL,         -- 2 jika hemat, 0 jika over
    is_saving INTEGER NOT NULL,             -- 1 jika hemat, 0 jika over
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, month)
);

CREATE TABLE IF NOT EXISTS point_redemptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    points_used INTEGER NOT NULL,
    reward_description TEXT NOT NULL,
    redeemed_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(user_id, type);
CREATE INDEX IF NOT EXISTS idx_wallets_user ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(user_id);
