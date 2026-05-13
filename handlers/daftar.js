const { findUser, createUser, verifyUser, createWallet } = require('../db/database');
const { startCaptcha, validateCaptcha, hasCaptchaSession } = require('../middleware/captcha');
const { logToSheet } = require('../utils/googleSheets');

/**
 * Handler untuk command /daftar
 */
function handleDaftar(bot, msg) {
    const chatId = msg.chat.id;
    const telegramId = msg.from.id;
    const username = msg.from.username || '';
    const firstName = msg.from.first_name || '';

    const user = findUser(telegramId);

    if (user && user.is_verified) {
        bot.sendMessage(chatId, '✅ Kamu sudah terdaftar dan terverifikasi! Ketik /help untuk melihat perintah.');
        return;
    }

    // Jika belum ada di DB, buat user (belum verified)
    if (!user) {
        createUser(telegramId, username, firstName);
    }

    // Generate dan kirim soal CAPTCHA
    const question = startCaptcha(telegramId);
    bot.sendMessage(chatId,
        `🤖 <b>Verifikasi Keamanan (CAPTCHA)</b>\n\n` +
        `Untuk melindungi bot dari spam, silakan jawab soal matematika berikut:\n\n` +
        `Berapa <b>${question}</b> ?\n\n` +
        `<i>Balas pesan ini langsung dengan angka jawabannya. Waktu kamu 5 menit!</i>`,
        { parse_mode: 'HTML' }
    );
}

/**
 * Handler untuk mengecek balasan CAPTCHA dari user
 */
function handleCaptchaAnswer(bot, msg) {
    const chatId = msg.chat.id;
    const telegramId = msg.from.id;
    const answer = msg.text.trim();

    // Hanya proses jika user sedang dalam sesi CAPTCHA
    if (!hasCaptchaSession(telegramId)) return;

    const result = validateCaptcha(telegramId, answer);

    if (result === 'correct') {
        // Verifikasi berhasil!
        verifyUser(telegramId);
        
        // Buat dompet default
        createWallet(telegramId, 'Cash');
        createWallet(telegramId, 'BCA');
        createWallet(telegramId, 'Gopay');

        bot.sendMessage(chatId,
            `🎉 <b>Verifikasi Berhasil!</b>\n\n` +
            `Selamat datang di Pennywise! Akun kamu sudah aktif.\n` +
            `Saya juga sudah membuatkan 3 dompet awal untukmu: <b>Cash</b>, <b>BCA</b>, dan <b>Gopay</b>.\n\n` +
            `👉 Ketik /help untuk melihat cara mencatat transaksi.`,
            { parse_mode: 'HTML' }
        );

        // Log aktivitas login ke Spreadsheet
        logToSheet({
            username: msg.from.username || msg.from.first_name || 'Unknown',
            action: 'Login',
            command: '/daftar (Verifikasi Berhasil)',
            amount: '',
            category: '',
            wallet: '',
            description: ''
        });
    } else if (result === 'wrong') {
        // Jawaban salah, berikan soal baru
        const question = startCaptcha(telegramId);
        bot.sendMessage(chatId,
            `❌ <b>Jawaban Salah!</b> Coba lagi ya.\n\n` +
            `Berapa <b>${question}</b> ?`,
            { parse_mode: 'HTML' }
        );
    } else if (result === 'expired') {
        bot.sendMessage(chatId, '⏰ Waktu habis! Silakan ketik /daftar lagi untuk memulai ulang verifikasi.');
    }
}

module.exports = { handleDaftar, handleCaptchaAnswer };
