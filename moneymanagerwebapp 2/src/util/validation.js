export const validateEmail = (email) => {
    if (email.trim()) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    return false;
}

// Accepts: 0XXXXXXXXX (10 digits) or +255XXXXXXXXX (12 digits after country code)
// Second digit after prefix must be 6 or 7 (Tanzanian mobile range)
export const validateTanzaniaPhone = (phone) => {
    const cleaned = phone.trim().replace(/[\s\-()]/g, "");
    return /^(\+255|0)[67]\d{8}$/.test(cleaned);
}