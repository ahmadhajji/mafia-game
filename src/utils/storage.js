/**
 * Local Storage Persistence
 * Save and restore game state
 */

const STORAGE_KEY = 'mafia_game_state';
const SETTINGS_KEY = 'mafia_game_settings';
const VIEWED_TOKENS_KEY = 'mafia_viewed_tokens';

/**
 * Save current game state to localStorage
 */
export function saveGameState(state) {
    try {
        const stateToSave = {
            ...state,
            savedAt: Date.now(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
        console.log('[Storage] Game state saved');
        return true;
    } catch (e) {
        console.error('[Storage] Failed to save game state:', e);
        return false;
    }
}

/**
 * Load game state from localStorage
 */
export function loadGameState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            console.log('[Storage] No saved game state found');
            return null;
        }
        const state = JSON.parse(saved);
        console.log('[Storage] Game state loaded from', new Date(state.savedAt));
        return state;
    } catch (e) {
        console.error('[Storage] Failed to load game state:', e);
        return null;
    }
}

/**
 * Clear saved game state
 */
export function clearGameState() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        console.log('[Storage] Game state cleared');
        return true;
    } catch (e) {
        console.error('[Storage] Failed to clear game state:', e);
        return false;
    }
}

/**
 * Save settings (persists between games)
 */
export function saveSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        console.log('[Storage] Settings saved');
        return true;
    } catch (e) {
        console.error('[Storage] Failed to save settings:', e);
        return false;
    }
}

/**
 * Load settings
 */
export function loadSettings() {
    try {
        const saved = localStorage.getItem(SETTINGS_KEY);
        if (!saved) {
            return null;
        }
        return JSON.parse(saved);
    } catch (e) {
        console.error('[Storage] Failed to load settings:', e);
        return null;
    }
}

/**
 * Mark a token as viewed (for QR reveal one-time view)
 */
export function markTokenViewed(token) {
    try {
        const viewed = getViewedTokens();
        viewed.push(token);
        localStorage.setItem(VIEWED_TOKENS_KEY, JSON.stringify(viewed));
        return true;
    } catch (e) {
        console.error('[Storage] Failed to mark token as viewed:', e);
        return false;
    }
}

/**
 * Check if a token has been viewed
 */
export function isTokenViewed(token) {
    const viewed = getViewedTokens();
    return viewed.includes(token);
}

/**
 * Get all viewed tokens
 */
export function getViewedTokens() {
    try {
        const saved = localStorage.getItem(VIEWED_TOKENS_KEY);
        if (!saved) {
            return [];
        }
        return JSON.parse(saved);
    } catch (e) {
        return [];
    }
}

/**
 * Clear viewed tokens (for new game)
 */
export function clearViewedTokens() {
    try {
        localStorage.removeItem(VIEWED_TOKENS_KEY);
        return true;
    } catch (e) {
        return false;
    }
}
