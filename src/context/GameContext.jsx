import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { assignRoles } from '../utils/roleAssignment';
import { generateGameId } from '../utils/tokenEncoder';
import { saveGameState, loadGameState, clearGameState, saveSettings, loadSettings, clearViewedTokens } from '../utils/storage';

// Initial state
const initialState = {
    // Settings
    playerCount: 6,
    mafiaCount: 1,
    sheriffEnabled: true,
    healerEnabled: true,
    jesterEnabled: false,
    godfatherEnabled: false,
    timers: {
        discussion: 300, // 5 minutes
        voting: 120,     // 2 minutes
        night: 60,       // 1 minute
    },
    revealMode: 'pass', // 'pass' | 'qr'
    darkMode: false,

    // Game data
    gameId: null,
    players: [],

    // Game state
    phase: 'setup', // setup | names | reveal | night | day | voting | end
    round: 0,
    currentPlayerIndex: 0,

    // Night actions
    mafiaTarget: null,
    sheriffTarget: null,
    healerTarget: null,

    // Results
    nightKill: null,
    nightSaved: false,
    lastInvestigation: null,
    winner: null,

    // History for undo
    actionHistory: [],
    log: [],

    // UI state
    timerRunning: false,
    timerRemaining: 0,
};

// Action types
const ACTIONS = {
    // Settings
    SET_PLAYER_COUNT: 'SET_PLAYER_COUNT',
    SET_MAFIA_COUNT: 'SET_MAFIA_COUNT',
    TOGGLE_ROLE: 'TOGGLE_ROLE',
    SET_TIMER: 'SET_TIMER',
    SET_REVEAL_MODE: 'SET_REVEAL_MODE',
    TOGGLE_DARK_MODE: 'TOGGLE_DARK_MODE',

    // Game setup
    SET_PLAYERS: 'SET_PLAYERS',
    START_GAME: 'START_GAME',

    // Phase transitions
    SET_PHASE: 'SET_PHASE',
    NEXT_PLAYER_REVEAL: 'NEXT_PLAYER_REVEAL',
    MARK_PLAYER_REVEALED: 'MARK_PLAYER_REVEALED',
    START_NIGHT: 'START_NIGHT',

    // Night actions
    SET_MAFIA_TARGET: 'SET_MAFIA_TARGET',
    SET_SHERIFF_TARGET: 'SET_SHERIFF_TARGET',
    SET_HEALER_TARGET: 'SET_HEALER_TARGET',
    PROCESS_NIGHT: 'PROCESS_NIGHT',
    CLEAR_INVESTIGATION: 'CLEAR_INVESTIGATION',

    // Day actions
    START_DISCUSSION: 'START_DISCUSSION',
    START_VOTING: 'START_VOTING',
    ELIMINATE_PLAYER: 'ELIMINATE_PLAYER',
    NO_ELIMINATION: 'NO_ELIMINATION',

    // Timer
    SET_TIMER_RUNNING: 'SET_TIMER_RUNNING',
    SET_TIMER_REMAINING: 'SET_TIMER_REMAINING',

    // Game control
    UNDO: 'UNDO',
    RESTART_GAME: 'RESTART_GAME',
    NEW_GAME: 'NEW_GAME',
    LOAD_STATE: 'LOAD_STATE',
    ADD_LOG: 'ADD_LOG',
};

// Reducer
function gameReducer(state, action) {
    // Save to history for undo (except for some actions)
    const saveToHistory = ![
        ACTIONS.LOAD_STATE,
        ACTIONS.UNDO,
        ACTIONS.SET_TIMER_RUNNING,
        ACTIONS.SET_TIMER_REMAINING,
        ACTIONS.TOGGLE_DARK_MODE,
        ACTIONS.ADD_LOG,
    ].includes(action.type);

    const newHistory = saveToHistory
        ? [...state.actionHistory.slice(-20), { state: { ...state, actionHistory: [] }, action }]
        : state.actionHistory;

    switch (action.type) {
        case ACTIONS.SET_PLAYER_COUNT:
            return { ...state, playerCount: action.payload, actionHistory: newHistory };

        case ACTIONS.SET_MAFIA_COUNT:
            return { ...state, mafiaCount: action.payload, actionHistory: newHistory };

        case ACTIONS.TOGGLE_ROLE:
            return { ...state, [action.payload]: !state[action.payload], actionHistory: newHistory };

        case ACTIONS.SET_TIMER:
            return {
                ...state,
                timers: { ...state.timers, [action.payload.type]: action.payload.value },
                actionHistory: newHistory,
            };

        case ACTIONS.SET_REVEAL_MODE:
            return { ...state, revealMode: action.payload, actionHistory: newHistory };

        case ACTIONS.TOGGLE_DARK_MODE:
            return { ...state, darkMode: !state.darkMode };

        case ACTIONS.SET_PLAYERS:
            return { ...state, players: action.payload, actionHistory: newHistory };

        case ACTIONS.START_GAME: {
            const gameId = generateGameId();
            const playersWithRoles = assignRoles(state.players, {
                mafiaCount: state.mafiaCount,
                sheriffEnabled: state.sheriffEnabled,
                healerEnabled: state.healerEnabled,
                jesterEnabled: state.jesterEnabled,
                godfatherEnabled: state.godfatherEnabled,
            });
            clearViewedTokens();
            return {
                ...state,
                gameId,
                players: playersWithRoles,
                phase: 'reveal',
                currentPlayerIndex: 0,
                round: 0,
                log: [{ time: Date.now(), text: 'Game started' }],
                actionHistory: newHistory,
            };
        }

        case ACTIONS.SET_PHASE:
            return { ...state, phase: action.payload, actionHistory: newHistory };

        case ACTIONS.NEXT_PLAYER_REVEAL: {
            const nextIndex = state.currentPlayerIndex + 1;
            if (nextIndex >= state.players.length) {
                return {
                    ...state,
                    phase: 'night',
                    round: 1,
                    currentPlayerIndex: 0,
                    log: [...state.log, { time: Date.now(), text: 'All roles revealed. Night 1 begins.' }],
                    actionHistory: newHistory,
                };
            }
            return { ...state, currentPlayerIndex: nextIndex, actionHistory: newHistory };
        }

        case ACTIONS.MARK_PLAYER_REVEALED: {
            const players = state.players.map((p, i) =>
                i === action.payload ? { ...p, revealed: true } : p
            );
            return { ...state, players, actionHistory: newHistory };
        }

        case ACTIONS.START_NIGHT:
            return {
                ...state,
                phase: 'night',
                mafiaTarget: null,
                sheriffTarget: null,
                healerTarget: null,
                lastInvestigation: null,
                actionHistory: newHistory,
            };

        case ACTIONS.SET_MAFIA_TARGET:
            return {
                ...state,
                mafiaTarget: action.payload,
                log: [...state.log, { time: Date.now(), text: `Night ${state.round}: Mafia targeted ${action.payload?.name || 'no one'}` }],
                actionHistory: newHistory,
            };

        case ACTIONS.SET_SHERIFF_TARGET:
            return {
                ...state,
                sheriffTarget: action.payload,
                log: [...state.log, { time: Date.now(), text: `Night ${state.round}: Sheriff investigated ${action.payload?.name || 'no one'}` }],
                actionHistory: newHistory,
            };

        case ACTIONS.SET_HEALER_TARGET:
            return {
                ...state,
                healerTarget: action.payload,
                log: [...state.log, { time: Date.now(), text: `Night ${state.round}: Healer protected ${action.payload?.name || 'no one'}` }],
                actionHistory: newHistory,
            };

        case ACTIONS.PROCESS_NIGHT: {
            const saved = state.mafiaTarget && state.healerTarget &&
                state.mafiaTarget.id === state.healerTarget.id;
            const killed = saved ? null : state.mafiaTarget;

            const players = state.players.map(p => {
                if (killed && p.id === killed.id) {
                    return { ...p, alive: false };
                }
                return p;
            });

            // Check win condition
            const winner = checkWinCondition(players);

            const logEntry = killed
                ? `Day ${state.round}: ${killed.name} was killed in the night.`
                : saved
                    ? `Day ${state.round}: The Healer saved their target!`
                    : `Day ${state.round}: No one died in the night.`;

            return {
                ...state,
                players,
                phase: winner ? 'end' : 'day',
                nightKill: killed,
                nightSaved: saved,
                winner,
                timerRemaining: state.timers.discussion,
                log: [...state.log, { time: Date.now(), text: logEntry }],
                actionHistory: newHistory,
            };
        }

        case ACTIONS.CLEAR_INVESTIGATION:
            return { ...state, lastInvestigation: null, actionHistory: newHistory };

        case ACTIONS.START_DISCUSSION:
            return {
                ...state,
                phase: 'day',
                timerRemaining: state.timers.discussion,
                timerRunning: false,
                actionHistory: newHistory,
            };

        case ACTIONS.START_VOTING:
            return {
                ...state,
                phase: 'voting',
                timerRemaining: state.timers.voting,
                timerRunning: false,
                actionHistory: newHistory,
            };

        case ACTIONS.ELIMINATE_PLAYER: {
            const players = state.players.map(p =>
                p.id === action.payload.id ? { ...p, alive: false } : p
            );

            // Check if Jester wins
            let winner = null;
            if (action.payload.role === 'jester') {
                winner = 'jester';
            } else {
                winner = checkWinCondition(players);
            }

            return {
                ...state,
                players,
                phase: winner ? 'end' : 'night',
                round: winner ? state.round : state.round + 1,
                winner,
                mafiaTarget: null,
                sheriffTarget: null,
                healerTarget: null,
                log: [...state.log, { time: Date.now(), text: `Day ${state.round}: ${action.payload.name} was eliminated by vote.` }],
                actionHistory: newHistory,
            };
        }

        case ACTIONS.NO_ELIMINATION:
            return {
                ...state,
                phase: 'night',
                round: state.round + 1,
                mafiaTarget: null,
                sheriffTarget: null,
                healerTarget: null,
                log: [...state.log, { time: Date.now(), text: `Day ${state.round}: No one was eliminated.` }],
                actionHistory: newHistory,
            };

        case ACTIONS.SET_TIMER_RUNNING:
            return { ...state, timerRunning: action.payload };

        case ACTIONS.SET_TIMER_REMAINING:
            return { ...state, timerRemaining: action.payload };

        case ACTIONS.UNDO: {
            if (state.actionHistory.length === 0) return state;
            const lastEntry = state.actionHistory[state.actionHistory.length - 1];
            return {
                ...lastEntry.state,
                darkMode: state.darkMode, // Preserve dark mode
                actionHistory: state.actionHistory.slice(0, -1),
            };
        }

        case ACTIONS.RESTART_GAME: {
            const playersWithRoles = assignRoles(state.players.map(p => ({ id: p.id, name: p.name })), {
                mafiaCount: state.mafiaCount,
                sheriffEnabled: state.sheriffEnabled,
                healerEnabled: state.healerEnabled,
                jesterEnabled: state.jesterEnabled,
                godfatherEnabled: state.godfatherEnabled,
            });
            const gameId = generateGameId();
            clearViewedTokens();
            return {
                ...state,
                gameId,
                players: playersWithRoles,
                phase: 'reveal',
                round: 0,
                currentPlayerIndex: 0,
                mafiaTarget: null,
                sheriffTarget: null,
                healerTarget: null,
                nightKill: null,
                nightSaved: false,
                lastInvestigation: null,
                winner: null,
                timerRunning: false,
                timerRemaining: 0,
                log: [{ time: Date.now(), text: 'Game restarted with same players' }],
                actionHistory: [],
            };
        }

        case ACTIONS.NEW_GAME:
            clearGameState();
            clearViewedTokens();
            return {
                ...initialState,
                darkMode: state.darkMode,
            };

        case ACTIONS.LOAD_STATE:
            return { ...action.payload, actionHistory: [] };

        case ACTIONS.ADD_LOG:
            return { ...state, log: [...state.log, { time: Date.now(), text: action.payload }] };

        default:
            return state;
    }
}

// Helper to check win condition
function checkWinCondition(players) {
    const alive = players.filter(p => p.alive);
    const mafiaAlive = alive.filter(p => p.role === 'mafia' || p.role === 'godfather').length;
    const villageAlive = alive.filter(p => p.role !== 'mafia' && p.role !== 'godfather' && p.role !== 'jester').length;

    if (mafiaAlive === 0) {
        return 'village';
    }
    if (mafiaAlive >= villageAlive) {
        return 'mafia';
    }
    return null;
}

// Context
const GameContext = createContext(null);

// Provider component
export function GameProvider({ children }) {
    const [state, dispatch] = useReducer(gameReducer, initialState);

    // Load saved state on mount
    useEffect(() => {
        const savedState = loadGameState();
        const savedSettings = loadSettings();

        if (savedState && savedState.phase !== 'setup' && savedState.phase !== 'end') {
            dispatch({ type: ACTIONS.LOAD_STATE, payload: savedState });
        } else if (savedSettings) {
            // Just restore settings
            Object.entries(savedSettings).forEach(([key, value]) => {
                if (key === 'playerCount') dispatch({ type: ACTIONS.SET_PLAYER_COUNT, payload: value });
                else if (key === 'mafiaCount') dispatch({ type: ACTIONS.SET_MAFIA_COUNT, payload: value });
                else if (key === 'revealMode') dispatch({ type: ACTIONS.SET_REVEAL_MODE, payload: value });
                else if (key === 'timers') {
                    Object.entries(value).forEach(([type, time]) => {
                        dispatch({ type: ACTIONS.SET_TIMER, payload: { type, value: time } });
                    });
                }
                else if (['sheriffEnabled', 'healerEnabled', 'jesterEnabled', 'godfatherEnabled'].includes(key)) {
                    if (state[key] !== value) {
                        dispatch({ type: ACTIONS.TOGGLE_ROLE, payload: key });
                    }
                }
            });
        }

        // Check for dark mode preference
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            dispatch({ type: ACTIONS.TOGGLE_DARK_MODE });
        }
    }, []);

    // Save state on changes
    useEffect(() => {
        if (state.phase !== 'setup') {
            saveGameState(state);
        }
        // Save settings
        saveSettings({
            playerCount: state.playerCount,
            mafiaCount: state.mafiaCount,
            sheriffEnabled: state.sheriffEnabled,
            healerEnabled: state.healerEnabled,
            jesterEnabled: state.jesterEnabled,
            godfatherEnabled: state.godfatherEnabled,
            timers: state.timers,
            revealMode: state.revealMode,
        });
    }, [state]);

    // Apply dark mode class
    useEffect(() => {
        if (state.darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [state.darkMode]);

    // Action creators
    const actions = {
        setPlayerCount: (count) => dispatch({ type: ACTIONS.SET_PLAYER_COUNT, payload: count }),
        setMafiaCount: (count) => dispatch({ type: ACTIONS.SET_MAFIA_COUNT, payload: count }),
        toggleRole: (role) => dispatch({ type: ACTIONS.TOGGLE_ROLE, payload: role }),
        setTimer: (type, value) => dispatch({ type: ACTIONS.SET_TIMER, payload: { type, value } }),
        setRevealMode: (mode) => dispatch({ type: ACTIONS.SET_REVEAL_MODE, payload: mode }),
        toggleDarkMode: () => dispatch({ type: ACTIONS.TOGGLE_DARK_MODE }),
        setPlayers: (players) => dispatch({ type: ACTIONS.SET_PLAYERS, payload: players }),
        startGame: () => dispatch({ type: ACTIONS.START_GAME }),
        setPhase: (phase) => dispatch({ type: ACTIONS.SET_PHASE, payload: phase }),
        nextPlayerReveal: () => dispatch({ type: ACTIONS.NEXT_PLAYER_REVEAL }),
        markPlayerRevealed: (index) => dispatch({ type: ACTIONS.MARK_PLAYER_REVEALED, payload: index }),
        startNight: () => dispatch({ type: ACTIONS.START_NIGHT }),
        setMafiaTarget: (player) => dispatch({ type: ACTIONS.SET_MAFIA_TARGET, payload: player }),
        setSheriffTarget: (player) => dispatch({ type: ACTIONS.SET_SHERIFF_TARGET, payload: player }),
        setHealerTarget: (player) => dispatch({ type: ACTIONS.SET_HEALER_TARGET, payload: player }),
        processNight: () => dispatch({ type: ACTIONS.PROCESS_NIGHT }),
        clearInvestigation: () => dispatch({ type: ACTIONS.CLEAR_INVESTIGATION }),
        startDiscussion: () => dispatch({ type: ACTIONS.START_DISCUSSION }),
        startVoting: () => dispatch({ type: ACTIONS.START_VOTING }),
        eliminatePlayer: (player) => dispatch({ type: ACTIONS.ELIMINATE_PLAYER, payload: player }),
        noElimination: () => dispatch({ type: ACTIONS.NO_ELIMINATION }),
        setTimerRunning: (running) => dispatch({ type: ACTIONS.SET_TIMER_RUNNING, payload: running }),
        setTimerRemaining: (time) => dispatch({ type: ACTIONS.SET_TIMER_REMAINING, payload: time }),
        undo: () => dispatch({ type: ACTIONS.UNDO }),
        restartGame: () => dispatch({ type: ACTIONS.RESTART_GAME }),
        newGame: () => dispatch({ type: ACTIONS.NEW_GAME }),
        addLog: (text) => dispatch({ type: ACTIONS.ADD_LOG, payload: text }),
    };

    return (
        <GameContext.Provider value={{ state, actions }}>
            {children}
        </GameContext.Provider>
    );
}

// Hook to use game context
export function useGame() {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
}
