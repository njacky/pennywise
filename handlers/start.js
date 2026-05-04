const { findUser } = require('../db/database');

/**
 * Handler untuk command /start
 */
function handleStart(bot, msg) {
    const chatId = msg.chat.id;
    const telegramId = msg.from.id;

    // Cek apakah user sudah ada dan terverifikasi
    const user = findUser(telegramId);

    if (user && user.is_verified) {
        bot.sendMessage(chatId, 
            `👋 Halo kembali, <b>${user.first_name || 'Pengguna'}</b>!\n\n` +
            `Pennywise siap membantu mencatat keuanganmu.\n` +
            `Ketik /help untuk melihat daftar perintah.`,
            { parse_mode: 'HTML' }
        );
    } else {
        bot.sendMessage(chatId,
            `🤡 <b>Selamat datang di Pennywise!</b>\n\n` +
            `Bot pencatat keuangan pribadimu yang super cepat dan mudah digunakan.\n\n` +
            `Untuk memulai, kamu harus mendaftar dan memverifikasi bahwa kamu bukan robot spam.\n\n` +
            `👉 <b>Ketik /daftar untuk mulai mendaftar.</b>`,
            { parse_mode: 'HTML' }
        );
    }
}

module.exports = { handleStart };
