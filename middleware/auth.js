const { findUser } = require('../db/database');

/**
 * Middleware: Cek apakah user terdaftar dan terverifikasi
 * Membungkus handler agar hanya user verified yang bisa akses
 *
 * @param {Function} handler - (bot, msg, user, ...args)
 * @returns {Function} Wrapped handler
 */
function requireAuth(handler) {
    return function (bot, msg, ...args) {
        const telegramId = msg.from.id;
        const user = findUser(telegramId);

        if (!user) {
            bot.sendMessage(msg.chat.id,
                '❌ Kamu belum terdaftar!\n\n' +
                'Ketik /daftar untuk mendaftar terlebih dahulu.',
                { parse_mode: 'HTML' }
            );
            return;
        }

        if (!user.is_verified) {
            bot.sendMessage(msg.chat.id,
                '🔒 Akun kamu belum diverifikasi.\n\n' +
                'Ketik /daftar untuk menyelesaikan verifikasi CAPTCHA.',
                { parse_mode: 'HTML' }
            );
            return;
        }

        // User valid — jalankan handler
        handler(bot, msg, user, ...args);
    };
}

module.exports = { requireAuth };
