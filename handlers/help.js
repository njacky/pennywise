const { separator } = require('../utils/formatter');

/**
 * Handler untuk command /help atau /bantuan
 */
function handleHelp(bot, msg) {
    const chatId = msg.chat.id;

    const helpMessage = `
🤡 <b>Bantuan Pennywise Bot</b> 🤡
${separator()}

<b>Pencatatan Transaksi:</b>
🟢 <code>/masuk [nominal] [kategori] [dompet] [keterangan]</code>
Catat pemasukan.
<i>Contoh: /masuk 5000000 Gaji BCA Gaji Bulanan</i>

🔴 <code>/keluar [nominal] [kategori] [dompet] [keterangan]</code>
Catat pengeluaran.
<i>Contoh: /keluar 50000 Makanan Gopay Makan Siang</i>

<b>Pengecekan Saldo:</b>
💼 <code>/saldo</code> — Lihat total semua saldo
💳 <code>/saldo [dompet]</code> — Lihat saldo spesifik (cth: /saldo Gopay)

<b>Lain-lain:</b>
ℹ️ <code>/help</code> — Tampilkan pesan ini

<i>Tips: Nominal bisa ditulis langsung (50000) atau dengan titik (50.000).</i>
`;

    bot.sendMessage(chatId, helpMessage, { parse_mode: 'HTML' });
}

module.exports = { handleHelp };
