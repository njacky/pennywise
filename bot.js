require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const path = require('path');
const { initDatabase } = require('./db/database');
const { requireAuth } = require('./middleware/auth');

// ============================================
// KONFIGURASI & INISIALISASI
// ============================================

const token = process.env.BOT_TOKEN;
const dbPath = process.env.DB_PATH || 'pennywise.db';

if (!token || token === 'ISI_TOKEN_BOT_DISINI') {
    console.error('❌ ERROR: BOT_TOKEN belum diatur!');
    console.error('Silakan isi BOT_TOKEN di file .env terlebih dahulu.');
    process.exit(1);
}

// Inisialisasi Database
initDatabase(path.join(__dirname, dbPath));

// Inisialisasi Bot
const bot = new TelegramBot(token, { polling: true });

console.log('🤡 Pennywise Bot is starting in polling mode...');

// ============================================
// HANDLERS
// ============================================

const { handleStart } = require('./handlers/start');
const { handleDaftar, handleCaptchaAnswer } = require('./handlers/daftar');
const { handleMasuk } = require('./handlers/masuk');
const { handleKeluar } = require('./handlers/keluar');
const { handleSaldo } = require('./handlers/saldo');
const { handleHelp } = require('./handlers/help');

// Command: /start
bot.onText(/\/start/, (msg) => {
    handleStart(bot, msg);
});

// Command: /daftar
bot.onText(/\/daftar/, (msg) => {
    handleDaftar(bot, msg);
});

// Command: /masuk [nominal] [kategori] [dompet] [keterangan]
// Menggunakan requireAuth middleware agar hanya user terverifikasi yang bisa akses
bot.onText(/\/masuk(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleMasuk)(bot, msg, match);
});

// Command: /keluar [nominal] [kategori] [dompet] [keterangan]
bot.onText(/\/keluar(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleKeluar)(bot, msg, match);
});

// Command: /saldo [opsional: dompet]
bot.onText(/\/saldo(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleSaldo)(bot, msg, match);
});

// Command: /help atau /bantuan
bot.onText(/\/(help|bantuan)/, (msg) => {
    // /help bisa diakses tanpa login agar user baru tahu cara pakai
    handleHelp(bot, msg);
});

// ============================================
// MESSAGE LISTENER UNTUK CAPTCHA
// ============================================

bot.on('message', (msg) => {
    // Abaikan pesan yang merupakan command (dimulai dengan '/')
    if (msg.text && msg.text.startsWith('/')) return;

    // Cek apakah balasan ini untuk CAPTCHA
    handleCaptchaAnswer(bot, msg);
});

// ============================================
// ERROR HANDLING
// ============================================

bot.on('polling_error', (error) => {
    console.error('Polling Error:', error.code, error.message);
});

console.log('✅ Bot is up and running!');
