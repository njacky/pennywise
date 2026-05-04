/**
 * Cek apakah string adalah nominal yang valid (angka positif)
 * Mendukung format: 50000, 50.000, 1500000, 1.500.000
 */
function isValidNominal(str) {
    if (!str) return false;
    const cleaned = str.replace(/\./g, '');
    return /^\d+$/.test(cleaned) && parseInt(cleaned) > 0;
}

/**
 * Parse string nominal ke angka
 * "1.500.000" → 1500000
 * "50000" → 50000
 */
function parseNominal(str) {
    if (!str) return 0;
    const cleaned = str.replace(/\./g, '');
    return parseInt(cleaned) || 0;
}

/**
 * Sanitize text input — hapus karakter HTML berbahaya
 */
function sanitizeText(str) {
    if (!str) return '';
    return str
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/&/g, '&amp;')
        .trim();
}

/**
 * Validasi nama dompet / kategori
 * Hanya huruf, angka, dan spasi. Max 30 karakter.
 */
function isValidName(str) {
    if (!str) return false;
    return /^[a-zA-Z0-9\s]{1,30}$/.test(str.trim());
}

module.exports = {
    isValidNominal,
    parseNominal,
    sanitizeText,
    isValidName,
};
