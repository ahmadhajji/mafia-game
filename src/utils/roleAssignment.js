/**
 * Role Assignment Logic
 * Assigns roles to players based on game configuration
 */

export const ROLES = {
    MAFIA: 'mafia',
    GODFATHER: 'godfather',
    SHERIFF: 'sheriff',
    HEALER: 'healer',
    JESTER: 'jester',
    VILLAGER: 'villager',
};

export const ROLE_DISPLAY = {
    [ROLES.MAFIA]: {
        name: 'Mafia',
        emoji: '🔪',
        description: 'Eliminate villagers at night. Win when Mafia equals or outnumbers villagers.',
        team: 'mafia',
    },
    [ROLES.GODFATHER]: {
        name: 'Godfather',
        emoji: '🎩',
        description: 'You are the Mafia leader. You appear innocent to the Sheriff.',
        team: 'mafia',
    },
    [ROLES.SHERIFF]: {
        name: 'Sheriff',
        emoji: '🔍',
        description: 'Investigate one player each night to learn if they are Mafia.',
        team: 'village',
    },
    [ROLES.HEALER]: {
        name: 'Healer',
        emoji: '💉',
        description: 'Protect one player each night from being eliminated.',
        team: 'village',
    },
    [ROLES.JESTER]: {
        name: 'Jester',
        emoji: '🃏',
        description: 'Win by getting yourself voted out during the day. You have no team.',
        team: 'neutral',
    },
    [ROLES.VILLAGER]: {
        name: 'Villager',
        emoji: '👤',
        description: 'Find and eliminate all Mafia members through discussion and voting.',
        team: 'village',
    },
};

/**
 * Fisher-Yates shuffle algorithm
 */
function shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Assign roles to players based on configuration
 * @param {Array} players - Array of player objects with id and name
 * @param {Object} config - Game configuration
 * @returns {Array} - Players array with roles assigned
 */
export function assignRoles(players, config) {
    const {
        mafiaCount = 1,
        sheriffEnabled = true,
        healerEnabled = true,
        jesterEnabled = false,
        godfatherEnabled = false,
    } = config;

    const numPlayers = players.length;
    const roles = [];

    // Determine mafia composition
    let regularMafia = mafiaCount;
    if (godfatherEnabled && mafiaCount >= 1) {
        roles.push(ROLES.GODFATHER);
        regularMafia = mafiaCount - 1;
    }

    for (let i = 0; i < regularMafia; i++) {
        roles.push(ROLES.MAFIA);
    }

    // Add special village roles
    if (sheriffEnabled) {
        roles.push(ROLES.SHERIFF);
    }
    if (healerEnabled) {
        roles.push(ROLES.HEALER);
    }

    // Add neutral roles
    if (jesterEnabled) {
        roles.push(ROLES.JESTER);
    }

    // Fill remaining with villagers
    const remainingSlots = numPlayers - roles.length;
    for (let i = 0; i < remainingSlots; i++) {
        roles.push(ROLES.VILLAGER);
    }

    // Shuffle roles
    const shuffledRoles = shuffle(roles);

    // Assign to players
    return players.map((player, index) => ({
        ...player,
        role: shuffledRoles[index],
        alive: true,
        revealed: false,
    }));
}

/**
 * Get role style class for UI
 */
export function getRoleCardClass(role) {
    const classMap = {
        [ROLES.MAFIA]: 'role-card-mafia',
        [ROLES.GODFATHER]: 'role-card-godfather',
        [ROLES.SHERIFF]: 'role-card-sheriff',
        [ROLES.HEALER]: 'role-card-healer',
        [ROLES.JESTER]: 'role-card-jester',
        [ROLES.VILLAGER]: 'role-card-villager',
    };
    return classMap[role] || 'role-card-villager';
}

/**
 * Check if role is on mafia team
 */
export function isMafiaTeam(role) {
    return role === ROLES.MAFIA || role === ROLES.GODFATHER;
}

/**
 * Get investigation result for sheriff
 * Godfather appears as "not mafia"
 */
export function getInvestigationResult(role) {
    if (role === ROLES.MAFIA) {
        return { isMafia: true, text: 'MAFIA' };
    }
    return { isMafia: false, text: 'NOT MAFIA' };
}
