require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { initDatabase, getDatabase } = require('./database');

const token = process.env.BOT_TOKEN;
const allowedUserId = process.env.ALLOWED_USER_ID;

if (!token || token === 'YOUR_BOT_TOKEN_HERE') {
    console.error('Error: BOT_TOKEN is not configured in .env file');
    process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

async function formatRupiah(number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
}

// Middleware to check allowed user
function isUserAllowed(msg) {
    const userId = msg.from.id.toString();
    if (!allowedUserId || allowedUserId === 'YOUR_TELEGRAM_USER_ID_HERE') {
        console.warn(`[WARNING] ALLOWED_USER_ID is not set in .env. Current user ID: ${userId}`);
        return true; // During setup, we might want to let the first user see their ID
    }
    
    if (userId !== allowedUserId) {
        console.log(`Unauthorized access attempt from user ID: ${userId}`);
        return false;
    }
    return true;
}

// Format Helper
function parseTransactionCommand(text) {
    // Expected format: /command [amount] [description]
    const match = text.match(/^\/(\w+)\s+(\d+)(?:\s+(.+))?/);
    if (!match) return null;
    
    return {
        amount: parseInt(match[2], 10),
        description: match[3] || 'Tanpa keterangan'
    };
}

async function startBot() {
    await initDatabase();

    // Setup command handlers
    
    // START / HELP
    bot.onText(/^\/(start|help)/, (msg) => {
        const chatId = msg.chat.id;
        
        if (msg.from.id.toString() !== allowedUserId && allowedUserId === 'YOUR_TELEGRAM_USER_ID_HERE') {
            bot.sendMessage(chatId, `Selamat datang di Pennywise!\n\nUser ID Telegram Anda adalah: \`${msg.from.id}\`\n\nSilakan masukkan User ID ini ke dalam file \`.env\` pada \`ALLOWED_USER_ID\` untuk mengamankan bot ini.`, { parse_mode: 'Markdown' });
            return;
        }

        if (!isUserAllowed(msg)) return;

        const helpText = `*Pennywise - Pencatat Keuangan*\n\n` +
            `Berikut perintah yang tersedia:\n` +
            `\`/masuk [nominal] [keterangan]\` - Catat pemasukan (Contoh: /masuk 5000000 Gaji Bulanan)\n` +
            `\`/keluar [nominal] [keterangan]\` - Catat pengeluaran (Contoh: /keluar 50000 Makan Siang)\n` +
            `\`/saldo\` - Cek sisa saldo saat ini\n` +
            `\`/laporan\` - Tampilkan 5 transaksi terakhir dan ringkasan`;
            
        bot.sendMessage(chatId, helpText, { parse_mode: 'Markdown' });
    });

    // MASUK (Income)
    bot.onText(/^\/masuk(\s+.*)?$/, async (msg, match) => {
        if (!isUserAllowed(msg)) return;
        const chatId = msg.chat.id;
        const input = match[0];
        
        const data = parseTransactionCommand(input);
        if (!data) {
            return bot.sendMessage(chatId, 'Format salah! Gunakan format:\n`/masuk [nominal] [keterangan]`\nContoh: `/masuk 5000000 Gaji`', { parse_mode: 'Markdown' });
        }

        try {
            const db = getDatabase();
            await db.run('INSERT INTO transactions (type, amount, description) VALUES (?, ?, ?)', ['masuk', data.amount, data.description]);
            bot.sendMessage(chatId, `✅ Berhasil mencatat pemasukan:\n${await formatRupiah(data.amount)}\nKeterangan: ${data.description}`);
        } catch (error) {
            console.error(error);
            bot.sendMessage(chatId, '❌ Terjadi kesalahan saat menyimpan data.');
        }
    });

    // KELUAR (Expense)
    bot.onText(/^\/keluar(\s+.*)?$/, async (msg, match) => {
        if (!isUserAllowed(msg)) return;
        const chatId = msg.chat.id;
        const input = match[0];
        
        const data = parseTransactionCommand(input);
        if (!data) {
            return bot.sendMessage(chatId, 'Format salah! Gunakan format:\n`/keluar [nominal] [keterangan]`\nContoh: `/keluar 50000 Makan siang`', { parse_mode: 'Markdown' });
        }

        try {
            const db = getDatabase();
            await db.run('INSERT INTO transactions (type, amount, description) VALUES (?, ?, ?)', ['keluar', data.amount, data.description]);
            
            // Calculate current balance
            const row = await db.get(`
                SELECT 
                    SUM(CASE WHEN type = 'masuk' THEN amount ELSE 0 END) - 
                    SUM(CASE WHEN type = 'keluar' THEN amount ELSE 0 END) as balance 
                FROM transactions
            `);
            const currentBalance = row.balance || 0;

            bot.sendMessage(chatId, `✅ Berhasil mencatat pengeluaran:\n${await formatRupiah(data.amount)}\nKeterangan: ${data.description}\n\nSisa Saldo: ${await formatRupiah(currentBalance)}`);
        } catch (error) {
            console.error(error);
            bot.sendMessage(chatId, '❌ Terjadi kesalahan saat menyimpan data.');
        }
    });

    // SALDO (Balance)
    bot.onText(/^\/saldo/, async (msg) => {
        if (!isUserAllowed(msg)) return;
        const chatId = msg.chat.id;

        try {
            const db = getDatabase();
            const row = await db.get(`
                SELECT 
                    SUM(CASE WHEN type = 'masuk' THEN amount ELSE 0 END) as totalMasuk,
                    SUM(CASE WHEN type = 'keluar' THEN amount ELSE 0 END) as totalKeluar
                FROM transactions
            `);
            
            const masuk = row.totalMasuk || 0;
            const keluar = row.totalKeluar || 0;
            const saldo = masuk - keluar;

            const message = `*Informasi Saldo*\n\n` +
                `Total Pemasukan: ${await formatRupiah(masuk)}\n` +
                `Total Pengeluaran: ${await formatRupiah(keluar)}\n` +
                `----------------------------------------\n` +
                `*Sisa Saldo: ${await formatRupiah(saldo)}*`;

            bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
        } catch (error) {
            console.error(error);
            bot.sendMessage(chatId, '❌ Terjadi kesalahan saat mengambil saldo.');
        }
    });

    // LAPORAN (Report - basic requirement in PRD)
    bot.onText(/^\/laporan/, async (msg) => {
        if (!isUserAllowed(msg)) return;
        const chatId = msg.chat.id;

        try {
            const db = getDatabase();
            
            // Get balance
            const balanceRow = await db.get(`
                SELECT 
                    SUM(CASE WHEN type = 'masuk' THEN amount ELSE 0 END) as totalMasuk,
                    SUM(CASE WHEN type = 'keluar' THEN amount ELSE 0 END) as totalKeluar
                FROM transactions
            `);
            const masuk = balanceRow.totalMasuk || 0;
            const keluar = balanceRow.totalKeluar || 0;
            const saldo = masuk - keluar;

            // Get last 5 transactions
            const lastTransactions = await db.all(`
                SELECT type, amount, description, timestamp
                FROM transactions
                ORDER BY timestamp DESC
                LIMIT 5
            `);

            let message = `*Laporan Ringkas*\n\n`;
            message += `Total Pemasukan: ${await formatRupiah(masuk)}\n`;
            message += `Total Pengeluaran: ${await formatRupiah(keluar)}\n`;
            message += `*Saldo Saat Ini: ${await formatRupiah(saldo)}*\n\n`;
            message += `*5 Transaksi Terakhir:*\n`;

            if (lastTransactions.length === 0) {
                message += `Belum ada transaksi.`;
            } else {
                lastTransactions.forEach(tx => {
                    const icon = tx.type === 'masuk' ? '🟢' : '🔴';
                    const sign = tx.type === 'masuk' ? '+' : '-';
                    // Format simple date
                    const date = new Date(tx.timestamp).toLocaleDateString('id-ID');
                    message += `${icon} ${date} | ${sign}${tx.amount} | ${tx.description}\n`;
                });
            }

            bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });

        } catch (error) {
            console.error(error);
            bot.sendMessage(chatId, '❌ Terjadi kesalahan saat membuat laporan.');
        }
    });

    // Handle unrecognized commands (simple fallback)
    bot.on('message', (msg) => {
        // Ignored if not allowed
        if (!isUserAllowed(msg)) return;
        
        // Check if message is a command that is not matched by our regex
        if (msg.text && msg.text.startsWith('/') && !msg.text.match(/^\/(start|help|masuk|keluar|saldo|laporan)/)) {
            bot.sendMessage(msg.chat.id, 'Perintah tidak dikenali. Ketik /help untuk melihat panduan.');
        }
    });

    console.log('Bot is running...');
}

startBot().catch(console.error);
