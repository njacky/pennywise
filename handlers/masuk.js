const { getWallet, addTransaction, getTotalBalance } = require('../db/database');
const { parseNominal, isValidName, sanitizeText } = require('../utils/validator');
const { formatRupiah, separator } = require('../utils/formatter');
const { logToSheet } = require('../utils/googleSheets');

/**
 * Handler untuk command /masuk
 * Format: /masuk [nominal] [kategori] [dompet] [keterangan]
 */
function handleMasuk(bot, msg, user, match) {
    const chatId = msg.chat.id;
    const telegramId = user.id; // user.id dari database

    // match[1] berisi parameter setelah /masuk
    const paramsStr = match[1] ? match[1].trim() : '';

    if (!paramsStr) {
        bot.sendMessage(chatId,
            `❌ <b>Format Salah!</b>\n\n` +
            `Format yang benar:\n<code>/masuk [nominal] [kategori] [dompet] [keterangan]</code>\n\n` +
            `Contoh:\n<code>/masuk 5000000 Gaji BCA Gaji Bulanan</code>`,
            { parse_mode: 'HTML' }
        );
        return;
    }

    // Parsing argument dengan regex pintar (mendukung spasi di keterangan)
    // Asumsi: [nominal] [kategori] [dompet] [keterangan...] 
    const parts = paramsStr.split(/\s+/);

    if (parts.length < 3) {
        bot.sendMessage(chatId, '❌ Parameter kurang! Minimal harus ada Nominal, Kategori, dan Dompet.');
        return;
    }

    const nominalStr = parts[0];
    const categoryName = parts[1];
    const walletName = parts[2];
    // Sisanya adalah keterangan
    const description = parts.length > 3 ? parts.slice(3).join(' ') : '';

    // Validasi input
    const amount = parseNominal(nominalStr);
    if (amount <= 0) {
        bot.sendMessage(chatId, '❌ Nominal tidak valid! Masukkan angka positif (contoh: 50000 atau 50.000).');
        return;
    }

    if (!isValidName(categoryName) || !isValidName(walletName)) {
        bot.sendMessage(chatId, '❌ Nama Kategori atau Dompet tidak valid! Gunakan huruf dan angka saja (max 30 karakter).');
        return;
    }

    const safeDescription = sanitizeText(description);

    try {
        // Cek apakah dompet ada
        const wallet = getWallet(telegramId, walletName);
        if (!wallet) {
            bot.sendMessage(chatId,
                `❌ Dompet <b>${walletName}</b> tidak ditemukan!\n` +
                `Gunakan /dompet list untuk melihat daftar dompetmu.`,
                { parse_mode: 'HTML' }
            );
            return;
        }

        // Proses transaksi
        addTransaction(telegramId, 'masuk', amount, categoryName, walletName, safeDescription);

        // Ambil saldo dompet yang baru update
        const updatedWallet = getWallet(telegramId, walletName);
        const totalSaldo = getTotalBalance(telegramId);

        // Kirim konfirmasi
        bot.sendMessage(chatId,
            `✅ <b>Pemasukan Berhasil Dicatat!</b>\n${separator()}\n` +
            `💰 <b>Nominal:</b> ${formatRupiah(amount)}\n` +
            `📂 <b>Kategori:</b> ${categoryName}\n` +
            `💳 <b>Dompet:</b> ${wallet.name} (Saldo: ${formatRupiah(updatedWallet.balance)})\n` +
            `📝 <b>Ket:</b> ${safeDescription || '-'}\n${separator()}\n` +
            `💼 <b>Total Saldo Kamu:</b> ${formatRupiah(totalSaldo)}`,
            { parse_mode: 'HTML' }
        );

        // Log ke Google Spreadsheet
        logToSheet({
            username: msg.from.username || msg.from.first_name || 'Unknown',
            action: 'Masuk',
            command: msg.text,
            amount: amount,
            category: categoryName,
            wallet: wallet.name,
            description: safeDescription
        });

    } catch (error) {
        console.error('Error in /masuk:', error);
        bot.sendMessage(chatId, '❌ Terjadi kesalahan sistem saat mencatat transaksi. Coba lagi nanti.');
    }
}

module.exports = { handleMasuk };
