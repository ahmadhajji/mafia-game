/**
 * Token Encoder/Decoder for QR Code Role Reveal
 * Uses simple obfuscation (not cryptographically secure, but prevents casual reading)
 */

// Simple XOR-based obfuscation with a seed
function xorObfuscate(str, seed) {
    let result = '';
    for (let i = 0; i < str.length; i++) {
        const charCode = str.charCodeAt(i) ^ seed.charCodeAt(i % seed.length);
        result += String.fromCharCode(charCode);
    }
    return result;
}

/**
 * Generate a random game ID
 */
export function generateGameId() {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

/**
 * Encode player data into a token for QR code
 * @param {number} playerId - Player index
 * @param {string} playerName - Player name
 * @param {string} role - Player role
 * @param {string} gameId - Unique game identifier
 * @returns {string} - Base64 encoded token
 */
export function encodeToken(playerId, playerName, role, gameId) {
    const payload = JSON.stringify({
        p: playerId,
        n: playerName,
        r: role,
        g: gameId,
        t: Date.now(),
    });

    // XOR obfuscate with game ID as seed
    const obfuscated = xorObfuscate(payload, gameId);

    // Base64 encode
    const encoded = btoa(unescape(encodeURIComponent(obfuscated)));

    // Make URL-safe
    return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Decode a token back to player data
 * @param {string} token - The encoded token
 * @param {string} gameId - The game ID used for encoding
 * @returns {Object|null} - Decoded payload or null if invalid
 */
export function decodeToken(token, gameId) {
    try {
        // Restore Base64 format
        let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
        // Add padding if needed
        while (base64.length % 4) {
            base64 += '=';
        }

        // Base64 decode
        const obfuscated = decodeURIComponent(escape(atob(base64)));

        // XOR de-obfuscate
        const payload = xorObfuscate(obfuscated, gameId);

        return JSON.parse(payload);
    } catch (e) {
        console.error('Failed to decode token:', e);
        return null;
    }
}

/**
 * Decode token without knowing game ID (embedded in URL params)
 * Token format includes game ID
 */
export function decodeTokenSelfContained(token) {
    try {
        // First, try to extract game ID from the token itself
        // We'll use a different format: gameId.encodedPayload
        const parts = token.split('.');
        if (parts.length !== 2) {
            return null;
        }

        const [gameId, encodedPayload] = parts;
        return decodeToken(encodedPayload, gameId);
    } catch (e) {
        console.error('Failed to decode self-contained token:', e);
        return null;
    }
}

/**
 * Create self-contained token with game ID prefix
 */
export function createSelfContainedToken(playerId, playerName, role, gameId) {
    const encoded = encodeToken(playerId, playerName, role, gameId);
    return `${gameId}.${encoded}`;
}

/**
 * Generate reveal URL for a player
 * @param {Object} player - Player object with id, name, role
 * @param {string} gameId - Game ID
 * @param {string} baseUrl - Base URL of the app
 * @returns {string} - Full URL for QR code
 */
export function generateRevealUrl(player, gameId, baseUrl) {
    const token = createSelfContainedToken(player.id, player.name, player.role, gameId);
    return `${baseUrl}?reveal=${encodeURIComponent(token)}`;
}
