const { getAllWallets, getWallet, getTotalBalance } = require('../db/database');
const { formatRupiah, separator } = require('../utils/formatter');
const { isValidName } = require('../utils/validator');

/**
 * Handler untuk command /saldo
 * Bisa dipanggil: `/saldo` (total) atau `/saldo [dompet]` (spesifik)
 */
function handleSaldo(bot, msg, user, match) {
    const chatId = msg.chat.id;
    const telegramId = user.id;

    const walletName = match[1] ? match[1].trim() : '';

    try {
        if (!walletName) {
            // Tampilkan total saldo & semua dompet
            const wallets = getAllWallets(telegramId);
            const total = getTotalBalance(telegramId);

            if (wallets.length === 0) {
                bot.sendMessage(chatId, 'Kamu belum memiliki dompet. Ketik /daftar untuk inisialisasi awal.');
                return;
            }

            let message = `💼 <b>Total Saldo Kamu:</b> ${formatRupiah(total)}\n${separator()}\n`;
            message += `<b>Rincian Dompet:</b>\n`;
            
            wallets.forEach(w => {
                message += `• ${w.name}: <code>${formatRupiah(w.balance)}</code>\n`;
            });

            bot.sendMessage(chatId, message, { parse_mode: 'HTML' });

        } else {
            // Tampilkan saldo dompet spesifik
            if (!isValidName(walletName)) {
                bot.sendMessage(chatId, '❌ Nama dompet tidak valid.');
                return;
            }

            const wallet = getWallet(telegramId, walletName);
            if (!wallet) {
                bot.sendMessage(chatId, 
                    `❌ Dompet <b>${walletName}</b> tidak ditemukan!\n` +
                    `Ketik /saldo (tanpa parameter) untuk melihat semua dompetmu.`,
                    { parse_mode: 'HTML' }
                );
                return;
            }

            bot.sendMessage(chatId, 
                `💳 Saldo <b>${wallet.name}</b> saat ini:\n\n` +
                `<b>${formatRupiah(wallet.balance)}</b>`,
                { parse_mode: 'HTML' }
            );
        }
    } catch (error) {
        console.error('Error in /saldo:', error);
        bot.sendMessage(chatId, '❌ Terjadi kesalahan saat mengambil data saldo.');
    }
}

module.exports = { handleSaldo };
