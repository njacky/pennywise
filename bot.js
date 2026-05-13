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

// Set bot commands menu
bot.setMyCommands([
    { command: 'help', description: 'Tampilkan bantuan dan daftar perintah' },
    { command: 'masuk', description: 'Catat pemasukan (Cth: /masuk 50000 Gaji BCA)' },
    { command: 'keluar', description: 'Catat pengeluaran (Cth: /keluar 20000 Makan Gopay)' },
    { command: 'saldo', description: 'Cek total saldo atau saldo spesifik' },
    { command: 'laporan', description: 'Ringkasan laporan dan transaksi terakhir' },
    { command: 'dompet', description: 'Manajemen dompet (/dompet baru | /dompet list)' },
    { command: 'kategori', description: 'Manajemen kategori (/kategori baru | /kategori list)' },
    { command: 'budget', description: 'Manajemen anggaran (/budget set | /budget status)' },
    { command: 'daftar', description: 'Pendaftaran pengguna baru' },
    { command: 'status_langganan', description: 'Cek masa aktif bot' },
    { command: 'bayar', description: 'Informasi pembayaran/perpanjangan' }
]);

// ============================================
// HANDLERS
// ============================================

const { handleStart } = require('./handlers/start');
const { handleDaftar, handleCaptchaAnswer } = require('./handlers/daftar');
const { handleMasuk } = require('./handlers/masuk');
const { handleKeluar } = require('./handlers/keluar');
const { handleSaldo } = require('./handlers/saldo');
const { handleHelp } = require('./handlers/help');
const { handleLaporan } = require('./handlers/laporan');
const { handleDompet } = require('./handlers/dompet');
const { handleKategori } = require('./handlers/kategori');
const { handleBudget } = require('./handlers/budget');
const { handleLangganan } = require('./handlers/langganan');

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

// Command: /laporan [opsional: bulan]
bot.onText(/\/laporan(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleLaporan)(bot, msg, match);
});

// Command: /dompet [baru/list] [opsional: nama]
bot.onText(/\/dompet(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleDompet)(bot, msg, match);
});

// Command: /kategori [baru/list] [opsional: nama]
bot.onText(/\/kategori(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleKategori)(bot, msg, match);
});

// Command: /budget [set/status] [opsional: kategori] [opsional: nominal]
bot.onText(/\/budget(?:\s+(.+))?/, (msg, match) => {
    requireAuth(handleBudget)(bot, msg, match);
});

// Command: /status_langganan dan /bayar
bot.onText(/\/(status_langganan|bayar)/, (msg, match) => {
    requireAuth(handleLangganan)(bot, msg, match);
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
