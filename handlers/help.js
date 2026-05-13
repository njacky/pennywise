const { separator } = require('../utils/formatter');

/**
 * Handler untuk command /help atau /bantuan
 */
function handleHelp(bot, msg) {
    const chatId = msg.chat.id;

    const helpMessage = `
🤡 <b>Bantuan Pennywise Bot</b> 🤡
${separator()}

<b>📝 Pencatatan Transaksi:</b>
🟢 <code>/masuk [nominal] [kategori] [dompet] [keterangan]</code>
<i>Contoh: /masuk 5000000 Gaji BCA Gaji Bulanan</i>

🔴 <code>/keluar [nominal] [kategori] [dompet] [keterangan]</code>
<i>Contoh: /keluar 50000 Makanan Gopay Makan Siang</i>

<b>💰 Saldo & Laporan:</b>
💼 <code>/saldo</code> — Lihat total semua saldo
💳 <code>/saldo [dompet]</code> — Lihat saldo spesifik
📊 <code>/laporan</code> — Lihat 5-10 transaksi terakhir
📅 <code>/laporan [bulan]</code> — Lihat rekapitulasi bulan tertentu

<b>⚙️ Manajemen Kategori & Dompet:</b>
➕ <code>/dompet baru [nama]</code> — Tambah dompet baru
📋 <code>/dompet list</code> — Lihat daftar dompet
✏️ <code>/dompet ganti [Lama] > [Baru]</code> — Ubah nama dompet
🗑️ <code>/dompet hapus [nama]</code> — Hapus dompet
➕ <code>/kategori baru [nama]</code> — Tambah kategori baru
📋 <code>/kategori list</code> — Lihat daftar kategori
✏️ <code>/kategori ganti [Lama] > [Baru]</code> — Ubah nama kategori
🗑️ <code>/kategori hapus [nama]</code> — Hapus kategori

<b>🎯 Budget Tracking:</b>
💵 <code>/budget set [kategori] [nominal]</code> — Atur budget bulanan
📈 <code>/budget status</code> — Lihat sisa budget

<b>👑 Akses & Langganan:</b>
🔑 <code>/daftar</code> — Pendaftaran pengguna
⭐️ <code>/status_langganan</code> — Cek masa aktif bot
💳 <code>/bayar</code> — Informasi perpanjangan

<b>ℹ️ Lain-lain:</b>
ℹ️ <code>/help</code> — Tampilkan pesan ini

<i>Tips: Nominal bisa ditulis langsung (50000) atau dengan titik (50.000).</i>
`;

    bot.sendMessage(chatId, helpMessage, { parse_mode: 'HTML' });
}

module.exports = { handleHelp };
