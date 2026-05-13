const { findUser, createWallet, getAllWallets, updateWallet, deleteWallet } = require('../db/database');
const { formatRupiah, separator } = require('../utils/formatter');

function handleDompet(bot, msg, user, match) {
    const chatId = msg.chat.id;

    const fullArg = match && match[1] ? match[1].trim() : '';
    const parts = fullArg.split(' ');
    const action = parts[0] ? parts[0].toLowerCase() : null;
    const args = parts.slice(1).join(' ').trim();

    if (action === 'list') {
        const wallets = getAllWallets(user.id);
        let message = `💼 <b>Daftar Dompet Anda</b>\n${separator()}\n`;
        
        if (wallets.length === 0) {
            message += `<i>Anda belum memiliki dompet yang terdaftar. Ketik /dompet baru [nama] untuk membuat.</i>`;
        } else {
            wallets.forEach((w, i) => {
                message += `${i+1}. <b>${w.name}</b> : ${formatRupiah(w.balance)}\n`;
            });
        }
        return bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
    }

    if (action === 'baru') {
        if (!args) {
            return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/dompet baru [nama dompet]</code>', { parse_mode: 'HTML' });
        }
        
        try {
            createWallet(user.id, args);
            return bot.sendMessage(chatId, `✅ Dompet <b>${args}</b> berhasil didaftarkan!`, { parse_mode: 'HTML' });
        } catch (error) {
            return bot.sendMessage(chatId, `❌ Gagal mendaftarkan dompet (mungkin nama sudah ada).`, { parse_mode: 'HTML' });
        }
    }

    if (action === 'ganti') {
        // Format: /dompet ganti Lama > Baru
        const names = args.split('>');
        if (names.length !== 2) {
            return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/dompet ganti [Nama Lama] > [Nama Baru]</code>\nContoh: <code>/dompet ganti BCA > BCA Utama</code>', { parse_mode: 'HTML' });
        }
        
        const oldName = names[0].trim();
        const newName = names[1].trim();
        
        if (!oldName || !newName) {
            return bot.sendMessage(chatId, '⚠️ Nama dompet lama dan baru tidak boleh kosong.', { parse_mode: 'HTML' });
        }
        
        try {
            updateWallet(user.id, oldName, newName);
            return bot.sendMessage(chatId, `✅ Dompet <b>${oldName}</b> berhasil diubah menjadi <b>${newName}</b>!`, { parse_mode: 'HTML' });
        } catch (error) {
            console.error(error);
            return bot.sendMessage(chatId, `❌ Gagal mengubah dompet. Pastikan nama lama benar.`, { parse_mode: 'HTML' });
        }
    }

    if (action === 'hapus') {
        if (!args) {
            return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/dompet hapus [nama dompet]</code>', { parse_mode: 'HTML' });
        }
        
        try {
            deleteWallet(user.id, args);
            return bot.sendMessage(chatId, `✅ Dompet <b>${args}</b> berhasil dihapus!`, { parse_mode: 'HTML' });
        } catch (error) {
            console.error(error);
            return bot.sendMessage(chatId, `❌ Gagal menghapus dompet.`, { parse_mode: 'HTML' });
        }
    }

    bot.sendMessage(chatId, '⚠️ Perintah tidak dikenali. Gunakan `/dompet baru [nama]`, `/dompet list`, `/dompet ganti [Lama] > [Baru]`, atau `/dompet hapus [nama]`', { parse_mode: 'Markdown' });
}

module.exports = { handleDompet };
