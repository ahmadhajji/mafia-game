import { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useGame } from '../context/GameContext';
import { generateRevealUrl } from '../utils/tokenEncoder';
import Button from './ui/Button';

export default function RoleRevealQR() {
    const { state, actions } = useGame();
    const [revealedPlayers, setRevealedPlayers] = useState(new Set());
    const [selectedPlayer, setSelectedPlayer] = useState(null);

    // Generate base URL
    const baseUrl = useMemo(() => {
        if (typeof window !== 'undefined') {
            return window.location.origin + window.location.pathname;
        }
        return '';
    }, []);

    // Generate QR URLs for all players
    const playerUrls = useMemo(() => {
        return state.players.map(player => ({
            player,
            url: generateRevealUrl(player, state.gameId, baseUrl),
        }));
    }, [state.players, state.gameId, baseUrl]);

    const handleMarkRevealed = (playerId) => {
        setRevealedPlayers(prev => new Set([...prev, playerId]));
    };

    const handleShowQR = (player) => {
        setSelectedPlayer(player);
    };

    const handleCloseQR = () => {
        setSelectedPlayer(null);
    };

    const handleStartGame = () => {
        // Mark all as revealed and start night
        state.players.forEach((_, i) => actions.markPlayerRevealed(i));
        actions.nextPlayerReveal();
    };

    const allRevealed = revealedPlayers.size === state.players.length;

    return (
        <div className="min-h-screen p-4 pb-20">
            <div className="max-w-lg mx-auto">
                {/* Header */}
                <div className="text-center pt-8 pb-6">
                    <h1 className="text-2xl font-bold mb-2">📲 Scan Your Role</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Each player should scan their QR code with their phone
                    </p>
                </div>

                {/* Instructions */}
                <div className="card mb-6 bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800">
                    <h3 className="font-bold mb-2">Instructions:</h3>
                    <ol className="list-decimal list-inside text-sm space-y-1 text-gray-700 dark:text-gray-300">
                        <li>Tap a player's name to show their QR code</li>
                        <li>That player scans it with their phone camera</li>
                        <li>They view their role privately on their device</li>
                        <li>Mark as revealed once they've seen it</li>
                    </ol>
                </div>

                {/* Player list */}
                <div className="card">
                    <h2 className="font-bold mb-4">
                        Players ({revealedPlayers.size}/{state.players.length} revealed)
                    </h2>
                    <div className="space-y-2">
                        {playerUrls.map(({ player }) => (
                            <div
                                key={player.id}
                                className={`
                  flex items-center justify-between p-3 rounded-xl transition-all
                  ${revealedPlayers.has(player.id)
                                        ? 'bg-green-100 dark:bg-green-900/30'
                                        : 'bg-gray-100 dark:bg-gray-700'
                                    }
                `}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 flex items-center justify-center bg-white dark:bg-gray-600 rounded-full font-bold text-sm shadow">
                                        {player.id + 1}
                                    </span>
                                    <span className="font-medium">{player.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {revealedPlayers.has(player.id) ? (
                                        <span className="text-green-600 dark:text-green-400 text-sm font-medium">
                                            ✓ Done
                                        </span>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => handleShowQR(player)}
                                        >
                                            Show QR
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Ready button */}
                <div className="mt-6">
                    <Button
                        onClick={handleStartGame}
                        size="lg"
                        className="w-full"
                        disabled={revealedPlayers.size === 0}
                    >
                        {allRevealed ? 'All Ready - Start Game →' : 'Continue to Game →'}
                    </Button>
                    {!allRevealed && revealedPlayers.size > 0 && (
                        <p className="text-center text-sm text-amber-600 dark:text-amber-400 mt-2">
                            Some players haven't viewed their roles yet
                        </p>
                    )}
                </div>
            </div>

            {/* QR Code Modal */}
            {selectedPlayer && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
                    onClick={handleCloseQR}
                >
                    <div
                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full animate-slide-up"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="text-center mb-4">
                            <h3 className="text-xl font-bold">{selectedPlayer.name}</h3>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                                Scan this code with your phone
                            </p>
                        </div>

                        <div className="bg-white p-4 rounded-xl flex items-center justify-center">
                            <QRCodeSVG
                                value={playerUrls.find(p => p.player.id === selectedPlayer.id)?.url || ''}
                                size={256}
                                level="M"
                                includeMargin
                            />
                        </div>

                        <div className="mt-4 space-y-2">
                            <Button
                                onClick={() => {
                                    handleMarkRevealed(selectedPlayer.id);
                                    handleCloseQR();
                                }}
                                className="w-full"
                            >
                                ✓ Mark as Revealed
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={handleCloseQR}
                                className="w-full"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
