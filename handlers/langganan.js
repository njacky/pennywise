const { findUser } = require('../db/database');
const { separator } = require('../utils/formatter');

function handleLangganan(bot, msg, user, match) {
    const chatId = msg.chat.id;
    
    // Asumsikan match[0] berisi command lengkap
    const command = msg.text.split(' ')[0].toLowerCase();

    if (command === '/status_langganan') {
        let message = `⭐️ <b>Status Langganan Anda</b>\n${separator()}\n`;
        message += `Status: <b>Aktif / Premium (Fase Beta)</b>\n`;
        message += `Masa Aktif: <b>Lifetime</b> (Selama fase beta)\n\n`;
        message += `<i>Terima kasih telah menggunakan Pennywise Bot!</i>`;
        
        return bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
    }

    if (command === '/bayar') {
        let message = `💳 <b>Informasi Pembayaran</b>\n${separator()}\n`;
        message += `Saat ini Pennywise Bot masih dalam <b>Fase Beta</b> dan dapat digunakan secara <b>Gratis</b>!\n\n`;
        message += `Fitur pembayaran akan diaktifkan pada pembaruan mendatang. Selamat menikmati fitur gratis kami! 🎉`;
        
        return bot.sendMessage(chatId, message, { parse_mode: 'HTML' });
    }
}

module.exports = { handleLangganan };
