const { findUser, getRecentTransactions, getMonthlySpending, getMonthlyIncome, getTotalBalance, getDb } = require('../db/database');
const { formatRupiah, separator } = require('../utils/formatter');

function handleLaporan(bot, msg, user, match) {
    const chatId = msg.chat.id;

    const bulan = match && match[1] ? match[1].trim() : null;

    if (bulan) {
        // Implementasi untuk laporan bulan spesifik
        bot.sendMessage(chatId, `📊 Laporan untuk bulan <b>${bulan}</b> sedang dalam pengembangan.`, { parse_mode: 'HTML' });
        return;
    }

    const recent = getRecentTransactions(user.id, 10);
    const spending = getMonthlySpending(user.id);
    const income = getMonthlyIncome(user.id);
    const totalBalance = getTotalBalance(user.id);

    let message = `📊 <b>Ringkasan Laporan Bulan Ini</b>\n${separator()}\n`;
    message += `🟢 Pemasukan: ${formatRupiah(income)}\n`;
    message += `🔴 Pengeluaran: ${formatRupiah(spending)}\n`;
    message += `💼 Total Saldo: ${formatRupiah(totalBalance)}\n\n`;
    
    message += `<b>📝 10 Transaksi Terakhir:</b>\n`;
    if (recent.length === 0) {
        message += `<i>Belum ada transaksi.</i>`;
    } else {
        recent.forEach((t, i) => {
            const icon = t.type === 'masuk' ? '🟢' : '🔴';
            message += `${i+1}. ${icon} ${formatRupiah(t.amount)} - ${t.category} (${t.wallet})\n`;
        });
    }

    bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
}

module.exports = { handleLaporan };
