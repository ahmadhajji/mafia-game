import { useGame } from '../context/GameContext';
import Button from './ui/Button';
import Toggle from './ui/Toggle';

export default function SetupScreen() {
    const { state, actions } = useGame();

    const handleGenerateGame = () => {
        // Generate player list with placeholder names
        const players = Array.from({ length: state.playerCount }, (_, i) => ({
            id: i,
            name: `Player ${i + 1}`,
        }));
        actions.setPlayers(players);
        actions.setPhase('names');
    };

    // Calculate min mafia based on player count (roughly 1 per 6 players)
    const maxMafia = Math.min(2, Math.floor(state.playerCount / 4));

    // Count required special roles
    const specialRolesCount =
        state.mafiaCount +
        (state.sheriffEnabled ? 1 : 0) +
        (state.healerEnabled ? 1 : 0) +
        (state.jesterEnabled ? 1 : 0);

    const isValid = state.playerCount >= specialRolesCount + 2; // At least 2 villagers

    return (
        <div className="min-h-screen p-4 pb-20">
            <div className="max-w-md mx-auto space-y-6">
                {/* Header */}
                <div className="text-center pt-8 pb-4">
                    <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        🎭 Mafia Game
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        Set up your game
                    </p>
                </div>

                {/* Player Count */}
                <div className="card">
                    <h2 className="text-lg font-bold mb-4">Players</h2>
                    <div className="flex items-center gap-4">
                        <input
                            type="range"
                            min="6"
                            max="25"
                            value={state.playerCount}
                            onChange={(e) => actions.setPlayerCount(parseInt(e.target.value))}
                            className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                        <span className="text-2xl font-bold w-12 text-center text-indigo-600">
                            {state.playerCount}
                        </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        6–25 players supported
                    </p>
                </div>

                {/* Mafia Count */}
                <div className="card">
                    <h2 className="text-lg font-bold mb-4">Mafia Members</h2>
                    <div className="flex gap-3">
                        {[1, 2].map((count) => (
                            <button
                                key={count}
                                onClick={() => actions.setMafiaCount(count)}
                                disabled={count > maxMafia}
                                className={`
                  flex-1 py-4 rounded-xl font-bold text-lg transition-all
                  ${state.mafiaCount === count
                                        ? 'bg-red-600 text-white shadow-lg scale-105'
                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }
                  ${count > maxMafia ? 'opacity-50 cursor-not-allowed' : ''}
                `}
                            >
                                {count} Mafia
                            </button>
                        ))}
                    </div>
                    {maxMafia < 2 && (
                        <p className="text-sm text-amber-600 dark:text-amber-400 mt-2">
                            Need at least 8 players for 2 Mafia
                        </p>
                    )}
                </div>

                {/* Core Roles */}
                <div className="card">
                    <h2 className="text-lg font-bold mb-4">Core Roles</h2>
                    <div className="space-y-2">
                        <Toggle
                            enabled={state.sheriffEnabled}
                            onChange={() => actions.toggleRole('sheriffEnabled')}
                            label="🔍 Sheriff"
                            description="Investigates one player each night"
                        />
                        <Toggle
                            enabled={state.healerEnabled}
                            onChange={() => actions.toggleRole('healerEnabled')}
                            label="💉 Healer"
                            description="Protects one player each night"
                        />
                    </div>
                </div>

                {/* Optional Roles */}
                <div className="card">
                    <h2 className="text-lg font-bold mb-2">Optional Roles</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Extra roles for advanced games
                    </p>
                    <div className="space-y-2">
                        <Toggle
                            enabled={state.godfatherEnabled}
                            onChange={() => actions.toggleRole('godfatherEnabled')}
                            label="🎩 Godfather"
                            description="Mafia leader who appears innocent to Sheriff"
                        />
                        <Toggle
                            enabled={state.jesterEnabled}
                            onChange={() => actions.toggleRole('jesterEnabled')}
                            label="🃏 Jester"
                            description="Wins if voted out during the day"
                        />
                    </div>
                </div>

                {/* Reveal Mode */}
                <div className="card">
                    <h2 className="text-lg font-bold mb-4">Role Reveal Mode</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => actions.setRevealMode('pass')}
                            className={`
                p-4 rounded-xl text-center transition-all
                ${state.revealMode === 'pass'
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                }
              `}
                        >
                            <div className="text-2xl mb-2">📱</div>
                            <div className="font-bold">Pass Phone</div>
                            <div className="text-xs opacity-80">One device</div>
                        </button>
                        <button
                            onClick={() => actions.setRevealMode('qr')}
                            className={`
                p-4 rounded-xl text-center transition-all
                ${state.revealMode === 'qr'
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                }
              `}
                        >
                            <div className="text-2xl mb-2">📲</div>
                            <div className="font-bold">QR Codes</div>
                            <div className="text-xs opacity-80">Own phones</div>
                        </button>
                    </div>
                </div>

                {/* Timer Settings */}
                <div className="card">
                    <h2 className="text-lg font-bold mb-4">Timer Durations</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Discussion</span>
                                <span className="text-sm text-gray-500">{Math.floor(state.timers.discussion / 60)}:{(state.timers.discussion % 60).toString().padStart(2, '0')}</span>
                            </label>
                            <input
                                type="range"
                                min="60"
                                max="600"
                                step="30"
                                value={state.timers.discussion}
                                onChange={(e) => actions.setTimer('discussion', parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                        </div>
                        <div>
                            <label className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Voting</span>
                                <span className="text-sm text-gray-500">{Math.floor(state.timers.voting / 60)}:{(state.timers.voting % 60).toString().padStart(2, '0')}</span>
                            </label>
                            <input
                                type="range"
                                min="30"
                                max="300"
                                step="30"
                                value={state.timers.voting}
                                onChange={(e) => actions.setTimer('voting', parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                        </div>
                        <div>
                            <label className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium">Night Actions</span>
                                <span className="text-sm text-gray-500">{Math.floor(state.timers.night / 60)}:{(state.timers.night % 60).toString().padStart(2, '0')}</span>
                            </label>
                            <input
                                type="range"
                                min="30"
                                max="180"
                                step="15"
                                value={state.timers.night}
                                onChange={(e) => actions.setTimer('night', parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                        </div>
                    </div>
                </div>

                {/* Role Summary */}
                <div className="card bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border-indigo-200 dark:border-indigo-800">
                    <h2 className="text-lg font-bold mb-3">Role Distribution</h2>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-red-500">🔪</span>
                            <span>Mafia: {state.godfatherEnabled ? state.mafiaCount - 1 : state.mafiaCount}</span>
                        </div>
                        {state.godfatherEnabled && (
                            <div className="flex items-center gap-2">
                                <span>🎩</span>
                                <span>Godfather: 1</span>
                            </div>
                        )}
                        {state.sheriffEnabled && (
                            <div className="flex items-center gap-2">
                                <span className="text-blue-500">🔍</span>
                                <span>Sheriff: 1</span>
                            </div>
                        )}
                        {state.healerEnabled && (
                            <div className="flex items-center gap-2">
                                <span className="text-green-500">💉</span>
                                <span>Healer: 1</span>
                            </div>
                        )}
                        {state.jesterEnabled && (
                            <div className="flex items-center gap-2">
                                <span className="text-purple-500">🃏</span>
                                <span>Jester: 1</span>
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <span className="text-amber-500">👤</span>
                            <span>Villagers: {state.playerCount - specialRolesCount}</span>
                        </div>
                    </div>
                </div>

                {/* Generate Button */}
                <Button
                    onClick={handleGenerateGame}
                    disabled={!isValid}
                    size="lg"
                    className="w-full"
                >
                    Generate Game →
                </Button>

                {!isValid && (
                    <p className="text-center text-red-500 text-sm">
                        Too many special roles! Add more players or disable some roles.
                    </p>
                )}
            </div>
        </div>
    );
}
