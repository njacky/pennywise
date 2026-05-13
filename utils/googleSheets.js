const fetch = require('node-fetch'); // Atau native fetch di Node 18+

/**
 * Fungsi untuk mencatat aktivitas ke Google Spreadsheet melalui Webhook
 * @param {Object} data 
 * @param {string} data.username
 * @param {string} data.action - "Login", "Masuk", atau "Keluar"
 * @param {string} data.command - Command asli yang diketik
 * @param {number|string} data.amount - Nominal
 * @param {string} data.category - Kategori
 * @param {string} data.wallet - Dompet
 * @param {string} data.description - Keterangan
 */
async function logToSheet(data) {
    const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;

    // Jika webhook URL belum di-set, skip fungsi ini
    if (!webhookUrl || webhookUrl.trim() === '' || webhookUrl.includes('script.google.com/macros/s/GANTI_DENGAN_URL_WEB_APP_KAMU/exec')) {
        console.warn('⚠️ Webhook URL belum diatur, data tidak dicatat ke Spreadsheet.');
        return;
    }

    try {
        const _fetch = typeof fetch !== 'undefined' ? fetch : require('node-fetch');
        const response = await _fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            console.error('❌ Gagal mencatat ke Spreadsheet. Status:', response.status);
        } else {
            console.log(`✅ Aktivitas (${data.action}) dari ${data.username} berhasil dicatat ke Spreadsheet.`);
        }
    } catch (error) {
        console.error('❌ Error saat mencatat ke Spreadsheet:', error.message);
    }
}

module.exports = { logToSheet };
