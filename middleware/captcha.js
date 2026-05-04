/**
 * CAPTCHA System — Generate & Validate soal matematika
 * Mencegah bot spam dengan verifikasi sederhana
 */

// In-memory store untuk CAPTCHA sessions
// Key: telegram_id, Value: { answer, expiresAt }
const captchaSessions = new Map();

// Timeout CAPTCHA: 5 menit
const CAPTCHA_TIMEOUT = 5 * 60 * 1000;

/**
 * Generate soal matematika sederhana
 * @returns {{ question: string, answer: number }}
 */
function generateCaptcha() {
    const operators = ['+', '-', 'x'];
    const operator = operators[Math.floor(Math.random() * operators.length)];

    let a, b, answer;

    switch (operator) {
        case '+':
            a = Math.floor(Math.random() * 50) + 1;
            b = Math.floor(Math.random() * 50) + 1;
            answer = a + b;
            break;
        case '-':
            a = Math.floor(Math.random() * 50) + 10;
            b = Math.floor(Math.random() * a);
            answer = a - b;
            break;
        case 'x':
            a = Math.floor(Math.random() * 12) + 1;
            b = Math.floor(Math.random() * 12) + 1;
            answer = a * b;
            break;
    }

    return {
        question: `${a} ${operator} ${b}`,
        answer,
    };
}

/**
 * Mulai sesi CAPTCHA untuk user
 * @param {number} telegramId
 * @returns {string} Soal CAPTCHA
 */
function startCaptcha(telegramId) {
    const captcha = generateCaptcha();
    captchaSessions.set(telegramId, {
        answer: captcha.answer,
        expiresAt: Date.now() + CAPTCHA_TIMEOUT,
    });
    return captcha.question;
}

/**
 * Validasi jawaban CAPTCHA
 * @param {number} telegramId
 * @param {string} userAnswer
 * @returns {'correct' | 'wrong' | 'expired' | 'no_session'}
 */
function validateCaptcha(telegramId, userAnswer) {
    const session = captchaSessions.get(telegramId);

    if (!session) return 'no_session';

    if (Date.now() > session.expiresAt) {
        captchaSessions.delete(telegramId);
        return 'expired';
    }

    const parsed = parseInt(userAnswer);
    if (isNaN(parsed)) return 'wrong';

    if (parsed === session.answer) {
        captchaSessions.delete(telegramId);
        return 'correct';
    }

    return 'wrong';
}

/**
 * Cek apakah user sedang dalam sesi CAPTCHA
 */
function hasCaptchaSession(telegramId) {
    const session = captchaSessions.get(telegramId);
    if (!session) return false;

    if (Date.now() > session.expiresAt) {
        captchaSessions.delete(telegramId);
        return false;
    }

    return true;
}

/**
 * Hapus sesi CAPTCHA
 */
function clearCaptcha(telegramId) {
    captchaSessions.delete(telegramId);
}

module.exports = {
    startCaptcha,
    validateCaptcha,
    hasCaptchaSession,
    clearCaptcha,
};
