import { useGame } from '../context/GameContext';
import { ROLE_DISPLAY } from '../utils/roleAssignment';
import Button from './ui/Button';

export default function EndScreen() {
    const { state, actions } = useGame();

    const getWinnerInfo = () => {
        switch (state.winner) {
            case 'village':
                return {
                    emoji: '🏆',
                    title: 'Village Wins!',
                    subtitle: 'All Mafia members have been eliminated!',
                    color: 'from-green-500 to-emerald-600',
                };
            case 'mafia':
                return {
                    emoji: '🔪',
                    title: 'Mafia Wins!',
                    subtitle: 'The Mafia has taken control of the village!',
                    color: 'from-red-600 to-red-800',
                };
            case 'jester':
                return {
                    emoji: '🃏',
                    title: 'Jester Wins!',
                    subtitle: 'The Jester fooled everyone and got voted out!',
                    color: 'from-purple-500 to-purple-700',
                };
            default:
                return {
                    emoji: '🎭',
                    title: 'Game Over',
                    subtitle: '',
                    color: 'from-gray-600 to-gray-800',
                };
        }
    };

    const winnerInfo = getWinnerInfo();

    // Group players by team
    const mafiaTeam = state.players.filter(p => p.role === 'mafia' || p.role === 'godfather');
    const villageTeam = state.players.filter(p => p.role !== 'mafia' && p.role !== 'godfather' && p.role !== 'jester');
    const jester = state.players.find(p => p.role === 'jester');

    return (
        <div className="min-h-screen p-4 pb-20">
            <div className="max-w-md mx-auto space-y-6">
                {/* Winner announcement */}
                <div className={`card bg-gradient-to-br ${winnerInfo.color} text-white text-center py-12 animate-fade-in`}>
                    <div className="text-6xl mb-4">{winnerInfo.emoji}</div>
                    <h1 className="text-3xl font-extrabold mb-2">{winnerInfo.title}</h1>
                    <p className="text-lg opacity-90">{winnerInfo.subtitle}</p>
                </div>

                {/* Game stats */}
                <div className="card">
                    <h2 className="font-bold mb-3">📊 Game Summary</h2>
                    <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-xl">
                            <div className="text-2xl font-bold text-indigo-600">{state.round}</div>
                            <div className="text-sm text-gray-500">Rounds</div>
                        </div>
                        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-xl">
                            <div className="text-2xl font-bold text-red-500">
                                {state.players.filter(p => !p.alive).length}
                            </div>
                            <div className="text-sm text-gray-500">Eliminated</div>
                        </div>
                    </div>
                </div>

                {/* Role reveal */}
                <div className="card">
                    <h2 className="font-bold mb-4">🎭 Role Reveal</h2>

                    {/* Mafia team */}
                    <div className="mb-4">
                        <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2 flex items-center gap-1">
                            <span>🔪</span> Mafia Team
                        </h3>
                        <div className="space-y-1">
                            {mafiaTeam.map(player => {
                                const roleInfo = ROLE_DISPLAY[player.role];
                                return (
                                    <div
                                        key={player.id}
                                        className={`
                      flex items-center justify-between p-2 rounded-lg
                      ${player.alive ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-700 opacity-60'}
                    `}
                                    >
                                        <span className={player.alive ? '' : 'line-through'}>{player.name}</span>
                                        <span className="text-sm">
                                            {roleInfo?.emoji} {roleInfo?.name}
                                            {!player.alive && ' 💀'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Village team */}
                    <div className="mb-4">
                        <h3 className="text-sm font-semibold text-green-600 dark:text-green-400 mb-2 flex items-center gap-1">
                            <span>👥</span> Village Team
                        </h3>
                        <div className="space-y-1">
                            {villageTeam.map(player => {
                                const roleInfo = ROLE_DISPLAY[player.role];
                                return (
                                    <div
                                        key={player.id}
                                        className={`
                      flex items-center justify-between p-2 rounded-lg
                      ${player.alive ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700 opacity-60'}
                    `}
                                    >
                                        <span className={player.alive ? '' : 'line-through'}>{player.name}</span>
                                        <span className="text-sm">
                                            {roleInfo?.emoji} {roleInfo?.name}
                                            {!player.alive && ' 💀'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Jester */}
                    {jester && (
                        <div>
                            <h3 className="text-sm font-semibold text-purple-600 dark:text-purple-400 mb-2 flex items-center gap-1">
                                <span>🃏</span> Neutral
                            </h3>
                            <div
                                className={`
                  flex items-center justify-between p-2 rounded-lg
                  ${jester.alive ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-gray-100 dark:bg-gray-700 opacity-60'}
                `}
                            >
                                <span className={jester.alive ? '' : 'line-through'}>{jester.name}</span>
                                <span className="text-sm">
                                    🃏 Jester
                                    {!jester.alive && ' 💀'}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <div className="space-y-3">
                    <Button onClick={() => actions.restartGame()} size="lg" className="w-full">
                        🔄 Play Again (Same Players)
                    </Button>
                    <Button onClick={() => actions.newGame()} variant="secondary" size="lg" className="w-full">
                        🆕 New Game (New Setup)
                    </Button>
                </div>
            </div>
        </div>
    );
}
