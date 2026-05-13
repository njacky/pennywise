const { findUser, createCategory, getAllCategories, updateCategory, deleteCategory } = require('../db/database');
const { separator } = require('../utils/formatter');

function handleKategori(bot, msg, user, match) {
    const chatId = msg.chat.id;

    const fullArg = match && match[1] ? match[1].trim() : '';
    const parts = fullArg.split(' ');
    const action = parts[0] ? parts[0].toLowerCase() : null;
    const args = parts.slice(1).join(' ').trim();

    if (action === 'list') {
        const categories = getAllCategories(user.id);
        let message = `📑 <b>Daftar Kategori Anda</b>\n${separator()}\n`;
        
        if (categories.length === 0) {
            message += `<i>Anda belum memiliki kategori. Ketik /kategori baru [nama] untuk membuat.</i>`;
        } else {
            categories.forEach((c, i) => {
                const typeIcon = c.type === 'masuk' ? '🟢' : c.type === 'keluar' ? '🔴' : '🔵';
                message += `${i+1}. ${typeIcon} <b>${c.name}</b>\n`;
            });
        }
        return bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
    }

    if (action === 'baru') {
        if (!args) {
            return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/kategori baru [nama kategori]</code>', { parse_mode: 'HTML' });
        }
        
        try {
            createCategory(user.id, args, 'both');
            return bot.sendMessage(chatId, `✅ Kategori <b>${args}</b> berhasil didaftarkan!`, { parse_mode: 'HTML' });
        } catch (error) {
            return bot.sendMessage(chatId, `❌ Gagal mendaftarkan kategori (mungkin nama sudah ada).`, { parse_mode: 'HTML' });
        }
    }

    if (action === 'ganti') {
        // Format: /kategori ganti Lama > Baru
        const names = args.split('>');
        if (names.length !== 2) {
            return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/kategori ganti [Nama Lama] > [Nama Baru]</code>\nContoh: <code>/kategori ganti Makanan > F&B</code>', { parse_mode: 'HTML' });
        }
        
        const oldName = names[0].trim();
        const newName = names[1].trim();
        
        if (!oldName || !newName) {
            return bot.sendMessage(chatId, '⚠️ Nama kategori lama dan baru tidak boleh kosong.', { parse_mode: 'HTML' });
        }
        
        try {
            updateCategory(user.id, oldName, newName);
            return bot.sendMessage(chatId, `✅ Kategori <b>${oldName}</b> berhasil diubah menjadi <b>${newName}</b>!`, { parse_mode: 'HTML' });
        } catch (error) {
            console.error(error);
            return bot.sendMessage(chatId, `❌ Gagal mengubah kategori. Pastikan nama lama benar.`, { parse_mode: 'HTML' });
        }
    }

    if (action === 'hapus') {
        if (!args) {
            return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/kategori hapus [nama kategori]</code>', { parse_mode: 'HTML' });
        }
        
        try {
            deleteCategory(user.id, args);
            return bot.sendMessage(chatId, `✅ Kategori <b>${args}</b> berhasil dihapus!`, { parse_mode: 'HTML' });
        } catch (error) {
            console.error(error);
            return bot.sendMessage(chatId, `❌ Gagal menghapus kategori.`, { parse_mode: 'HTML' });
        }
    }

    bot.sendMessage(chatId, '⚠️ Perintah tidak dikenali. Gunakan `/kategori baru [nama]`, `/kategori list`, `/kategori ganti [Lama] > [Baru]`, atau `/kategori hapus [nama]`', { parse_mode: 'Markdown' });
}

module.exports = { handleKategori };
