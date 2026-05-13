const { findUser, setBudget, getBudgetStatus } = require('../db/database');
const { formatRupiah, separator } = require('../utils/formatter');

function handleBudget(bot, msg, user, match) {
    const chatId = msg.chat.id;

    const command = msg.text.split(' ')[0].toLowerCase();
    
    if (command === '/budget') {
        const action = match && match[1] ? match[1].split(' ')[0].toLowerCase() : null;
        
        if (action === 'status') {
            const budgets = getBudgetStatus(user.id);
            let message = `🎯 <b>Status Anggaran Bulan Ini</b>\n${separator()}\n`;
            
            if (budgets.length === 0) {
                message += `<i>Anda belum mengatur budget bulan ini. Ketik /budget set [kategori] [nominal] untuk mengatur budget.</i>`;
            } else {
                budgets.forEach((b, i) => {
                    const statusIcon = b.remaining >= 0 ? '🟢' : '🔴';
                    message += `${i+1}. <b>${b.category}</b>\n`;
                    message += `   Budget: ${formatRupiah(b.budget)}\n`;
                    message += `   Terpakai: ${formatRupiah(b.spent)}\n`;
                    message += `   Sisa: ${statusIcon} ${formatRupiah(b.remaining)}\n\n`;
                });
            }
            return bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
        }
        
        if (action === 'set') {
            const parts = match[1].split(' ').filter(Boolean);
            if (parts.length < 3) {
                return bot.sendMessage(chatId, '⚠️ Format salah. Gunakan: <code>/budget set [kategori] [nominal]</code>\nContoh: <code>/budget set Makanan 1500000</code>', { parse_mode: 'HTML' });
            }
            
            const category = parts.slice(1, parts.length - 1).join(' ');
            let nominalStr = parts[parts.length - 1].replace(/\./g, '');
            const amount = parseFloat(nominalStr);
            
            if (isNaN(amount) || amount <= 0) {
                return bot.sendMessage(chatId, '⚠️ Nominal harus berupa angka yang valid.', { parse_mode: 'HTML' });
            }
            
            try {
                setBudget(user.id, category, amount);
                return bot.sendMessage(chatId, `✅ Budget untuk kategori <b>${category}</b> bulan ini berhasil diatur sebesar <b>${formatRupiah(amount)}</b>.`, { parse_mode: 'HTML' });
            } catch (error) {
                console.error(error);
                return bot.sendMessage(chatId, `❌ Gagal mengatur budget. Terjadi kesalahan.`, { parse_mode: 'HTML' });
            }
        }
    }
    
    bot.sendMessage(chatId, '⚠️ Perintah tidak dikenali. Gunakan `/budget set [kategori] [nominal]` atau `/budget status`', { parse_mode: 'Markdown' });
}

module.exports = { handleBudget };
