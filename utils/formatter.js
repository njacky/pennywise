/**
 * Format angka ke format Rupiah
 * @param {number} amount - Jumlah uang
 * @returns {string} Format "Rp 1.500.000"
 */
function formatRupiah(amount) {
    const isNegative = amount < 0;
    const absAmount = Math.abs(amount);
    const formatted = absAmount.toLocaleString('id-ID');
    return `${isNegative ? '-' : ''}Rp ${formatted}`;
}

/**
 * Format tanggal ke format Indonesia
 * @param {string} dateStr - ISO date string
 * @returns {string} Format "4 Mei 2026, 14:30"
 */
function formatDate(dateStr) {
    const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const date = new Date(dateStr);
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

/**
 * Format tanggal singkat
 * @param {string} dateStr - ISO date string
 * @returns {string} Format "4 Mei 2026"
 */
function formatDateShort(dateStr) {
    const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const date = new Date(dateStr);
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Format transaksi untuk tampilan
 */
function formatTransaction(tx) {
    const emoji = tx.type === 'masuk' ? '💰' : '💸';
    const sign = tx.type === 'masuk' ? '+' : '-';
    const amount = formatRupiah(tx.amount);
    const desc = tx.description || '-';
    return `${emoji} ${sign}${amount}\n   📂 ${tx.category} • 💳 ${tx.wallet}\n   📝 ${desc}`;
}

/**
 * Buat separator line
 */
function separator() {
    return '━━━━━━━━━━━━━━━━━━━━━━━━━━';
}

module.exports = {
    formatRupiah,
    formatDate,
    formatDateShort,
    formatTransaction,
    separator,
};
