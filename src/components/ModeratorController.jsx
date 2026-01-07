import { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { ROLE_DISPLAY, isMafiaTeam, getInvestigationResult } from '../utils/roleAssignment';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Timer from './ui/Timer';
import GameLog from './GameLog';

export default function ModeratorController() {
    const { state, actions } = useGame();
    const [showLog, setShowLog] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(null);
    const [nightStep, setNightStep] = useState('mafia'); // mafia | sheriff | healer | done
    const [showSheriffResult, setShowSheriffResult] = useState(false);
    const [timerRunning, setTimerRunning] = useState(false);

    // Get alive players
    const alivePlayers = useMemo(() =>
        state.players.filter(p => p.alive),
        [state.players]
    );

    // Get specific role players who are alive
    const sheriffAlive = useMemo(() =>
        state.players.find(p => p.role === 'sheriff' && p.alive),
        [state.players]
    );

    const healerAlive = useMemo(() =>
        state.players.find(p => p.role === 'healer' && p.alive),
        [state.players]
    );

    const mafiaMembers = useMemo(() =>
        state.players.filter(p => isMafiaTeam(p.role) && p.alive),
        [state.players]
    );

    // Selectable targets (non-mafia for mafia, all alive for others)
    const mafiaTargets = useMemo(() =>
        alivePlayers.filter(p => !isMafiaTeam(p.role)),
        [alivePlayers]
    );

    const handleSelectTarget = (player, action) => {
        switch (action) {
            case 'mafia':
                actions.setMafiaTarget(player);
                break;
            case 'sheriff':
                actions.setSheriffTarget(player);
                break;
            case 'healer':
                actions.setHealerTarget(player);
                break;
        }
    };

    const handleNextNightStep = () => {
        if (nightStep === 'mafia') {
            if (sheriffAlive) {
                setNightStep('sheriff');
            } else if (healerAlive) {
                setNightStep('healer');
            } else {
                setNightStep('done');
            }
        } else if (nightStep === 'sheriff') {
            if (healerAlive) {
                setNightStep('healer');
            } else {
                setNightStep('done');
            }
        } else if (nightStep === 'healer') {
            setNightStep('done');
        }
    };

    const handleProcessNight = () => {
        actions.processNight();
        setNightStep('mafia');
        setShowSheriffResult(false);
    };

    const handleStartVoting = () => {
        actions.startVoting();
        setTimerRunning(false);
    };

    const handleEliminatePlayer = (player) => {
        setShowConfirmModal({
            type: 'eliminate',
            player,
            message: `Eliminate ${player.name}?`,
        });
    };

    const handleConfirmElimination = () => {
        if (showConfirmModal?.player) {
            actions.eliminatePlayer(showConfirmModal.player);
        }
        setShowConfirmModal(null);
        setNightStep('mafia');
    };

    const handleNoElimination = () => {
        setShowConfirmModal({
            type: 'noElimination',
            message: 'Skip elimination and go to night?',
        });
    };

    const handleConfirmNoElimination = () => {
        actions.noElimination();
        setShowConfirmModal(null);
        setNightStep('mafia');
    };

    const handleUndo = () => {
        setShowConfirmModal({
            type: 'undo',
            message: 'Undo last action?',
        });
    };

    const handleConfirmUndo = () => {
        actions.undo();
        setShowConfirmModal(null);
    };

    const handleRestart = () => {
        setShowConfirmModal({
            type: 'restart',
            message: 'Restart the game with the same players? All progress will be lost.',
        });
    };

    const handleConfirmRestart = () => {
        actions.restartGame();
        setShowConfirmModal(null);
    };

    const handleNewGame = () => {
        setShowConfirmModal({
            type: 'newGame',
            message: 'Start a completely new game? All progress will be lost.',
        });
    };

    const handleConfirmNewGame = () => {
        actions.newGame();
        setShowConfirmModal(null);
    };

    // Render player selection grid
    const renderPlayerGrid = (players, selectedPlayer, onSelect, showRoles = false) => (
        <div className="grid grid-cols-2 gap-2">
            {players.map(player => {
                const isSelected = selectedPlayer?.id === player.id;
                const roleInfo = ROLE_DISPLAY[player.role];

                return (
                    <button
                        key={player.id}
                        onClick={() => onSelect(player)}
                        className={`
              p-3 rounded-xl text-left transition-all
              ${isSelected
                                ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                                : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }
            `}
                    >
                        <div className="font-medium truncate">{player.name}</div>
                        {showRoles && (
                            <div className={`text-xs ${isSelected ? 'text-indigo-200' : 'text-gray-500'}`}>
                                {roleInfo?.emoji} {roleInfo?.name}
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
    );

    return (
        <div className="min-h-screen p-4 pb-32">
            <div className="max-w-lg mx-auto space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between pt-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className={`phase-indicator ${state.phase === 'night' ? 'phase-night' : state.phase === 'voting' ? 'phase-voting' : 'phase-day'}`}>
                                {state.phase === 'night' ? '🌙 Night' : state.phase === 'voting' ? '🗳️ Voting' : '☀️ Day'} {state.round}
                            </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {alivePlayers.length} players alive
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setShowLog(!showLog)}>
                            📋
                        </Button>
                        <Button variant="secondary" size="sm" onClick={handleUndo} disabled={state.actionHistory.length === 0}>
                            ↩️
                        </Button>
                    </div>
                </div>

                {/* Log panel */}
                {showLog && <GameLog log={state.log} onClose={() => setShowLog(false)} />}

                {/* Night Phase */}
                {state.phase === 'night' && (
                    <div className="space-y-4">
                        {/* Night announcement */}
                        <div className="card bg-gradient-to-br from-indigo-900 to-purple-900 text-white">
                            <h2 className="text-xl font-bold mb-2">🌙 Night {state.round}</h2>
                            <p className="text-indigo-200">Everyone close your eyes...</p>
                        </div>

                        {/* Mafia action */}
                        {nightStep === 'mafia' && (
                            <div className="card">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className="text-2xl">🔪</span>
                                    <div>
                                        <h3 className="font-bold">Mafia's Turn</h3>
                                        <p className="text-sm text-gray-500">
                                            {mafiaMembers.map(m => m.name).join(', ')}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                    Select target to eliminate:
                                </p>
                                {renderPlayerGrid(mafiaTargets, state.mafiaTarget, (p) => handleSelectTarget(p, 'mafia'))}
                                <Button
                                    onClick={handleNextNightStep}
                                    className="w-full mt-4"
                                    disabled={!state.mafiaTarget}
                                >
                                    Confirm Target →
                                </Button>
                            </div>
                        )}

                        {/* Sheriff action */}
                        {nightStep === 'sheriff' && sheriffAlive && (
                            <div className="card">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className="text-2xl">🔍</span>
                                    <div>
                                        <h3 className="font-bold">Sheriff's Turn</h3>
                                        <p className="text-sm text-gray-500">{sheriffAlive.name}</p>
                                    </div>
                                </div>

                                {!showSheriffResult ? (
                                    <>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                            Select player to investigate:
                                        </p>
                                        {renderPlayerGrid(
                                            alivePlayers.filter(p => p.id !== sheriffAlive.id),
                                            state.sheriffTarget,
                                            (p) => handleSelectTarget(p, 'sheriff')
                                        )}
                                        <Button
                                            onClick={() => setShowSheriffResult(true)}
                                            className="w-full mt-4"
                                            disabled={!state.sheriffTarget}
                                        >
                                            Show Result to Sheriff →
                                        </Button>
                                    </>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="p-6 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl text-white text-center">
                                            <p className="text-sm opacity-80 mb-2">Hand device to Sheriff</p>
                                            <p className="text-lg mb-1">{state.sheriffTarget?.name} is...</p>
                                            <p className={`text-3xl font-bold ${getInvestigationResult(state.sheriffTarget?.role).isMafia ? 'text-red-300' : 'text-green-300'}`}>
                                                {getInvestigationResult(state.sheriffTarget?.role).text}
                                            </p>
                                        </div>
                                        <Button onClick={handleNextNightStep} className="w-full">
                                            Continue →
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Healer action */}
                        {nightStep === 'healer' && healerAlive && (
                            <div className="card">
                                <div className="flex items-center gap-3 mb-4">
                                    <span className="text-2xl">💉</span>
                                    <div>
                                        <h3 className="font-bold">Healer's Turn</h3>
                                        <p className="text-sm text-gray-500">{healerAlive.name}</p>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                    Select player to protect:
                                </p>
                                {renderPlayerGrid(alivePlayers, state.healerTarget, (p) => handleSelectTarget(p, 'healer'))}
                                <Button
                                    onClick={() => setNightStep('done')}
                                    className="w-full mt-4"
                                    disabled={!state.healerTarget}
                                >
                                    Confirm Protection →
                                </Button>
                            </div>
                        )}

                        {/* Night complete */}
                        {nightStep === 'done' && (
                            <div className="card">
                                <h3 className="font-bold mb-3">Night Actions Complete</h3>
                                <div className="space-y-2 text-sm mb-4">
                                    <div className="flex justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded">
                                        <span>Mafia target:</span>
                                        <span className="font-medium">{state.mafiaTarget?.name || 'None'}</span>
                                    </div>
                                    {sheriffAlive && (
                                        <div className="flex justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded">
                                            <span>Sheriff investigated:</span>
                                            <span className="font-medium">{state.sheriffTarget?.name || 'None'}</span>
                                        </div>
                                    )}
                                    {healerAlive && (
                                        <div className="flex justify-between p-2 bg-gray-100 dark:bg-gray-700 rounded">
                                            <span>Healer protected:</span>
                                            <span className="font-medium">{state.healerTarget?.name || 'None'}</span>
                                        </div>
                                    )}
                                </div>
                                <Button onClick={handleProcessNight} className="w-full">
                                    ☀️ End Night - Show Results
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                {/* Day Phase */}
                {state.phase === 'day' && (
                    <div className="space-y-4">
                        {/* Night results */}
                        <div className={`card ${state.nightKill ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : state.nightSaved ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : ''}`}>
                            <h2 className="text-xl font-bold mb-2">☀️ Day {state.round}</h2>
                            {state.nightKill ? (
                                <div className="text-red-600 dark:text-red-400">
                                    <span className="text-2xl mr-2">💀</span>
                                    <strong>{state.nightKill.name}</strong> was killed in the night!
                                </div>
                            ) : state.nightSaved ? (
                                <div className="text-green-600 dark:text-green-400">
                                    <span className="text-2xl mr-2">💉</span>
                                    The Healer saved someone's life!
                                </div>
                            ) : (
                                <div className="text-gray-600 dark:text-gray-400">
                                    <span className="text-2xl mr-2">😌</span>
                                    No one died in the night.
                                </div>
                            )}
                        </div>

                        {/* Discussion timer */}
                        <div className="card">
                            <h3 className="font-bold mb-4">💬 Discussion Time</h3>
                            <Timer
                                duration={state.timers.discussion}
                                running={timerRunning}
                                onToggle={() => setTimerRunning(!timerRunning)}
                                onComplete={() => setTimerRunning(false)}
                                label="Discussion"
                            />
                        </div>

                        {/* Start voting button */}
                        <Button onClick={handleStartVoting} size="lg" className="w-full">
                            🗳️ Start Voting Phase
                        </Button>
                    </div>
                )}

                {/* Voting Phase */}
                {state.phase === 'voting' && (
                    <div className="space-y-4">
                        <div className="card bg-gradient-to-br from-red-500 to-red-700 text-white">
                            <h2 className="text-xl font-bold mb-2">🗳️ Voting Time</h2>
                            <p className="text-red-100">Select a player to eliminate by vote</p>
                        </div>

                        {/* Timer */}
                        <div className="card">
                            <Timer
                                duration={state.timers.voting}
                                running={timerRunning}
                                onToggle={() => setTimerRunning(!timerRunning)}
                                onComplete={() => setTimerRunning(false)}
                                label="Voting"
                            />
                        </div>

                        {/* Player selection for elimination */}
                        <div className="card">
                            <h3 className="font-bold mb-3">Select player to eliminate:</h3>
                            <div className="space-y-2">
                                {alivePlayers.map(player => (
                                    <button
                                        key={player.id}
                                        onClick={() => handleEliminatePlayer(player)}
                                        className="w-full p-4 rounded-xl text-left bg-gray-100 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                    >
                                        <span className="font-medium">{player.name}</span>
                                    </button>
                                ))}
                            </div>
                            <Button
                                variant="secondary"
                                onClick={handleNoElimination}
                                className="w-full mt-4"
                            >
                                No Elimination (Skip to Night)
                            </Button>
                        </div>
                    </div>
                )}

                {/* Player roster */}
                <div className="card">
                    <h3 className="font-bold mb-3">Players</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {state.players.map(player => (
                            <div
                                key={player.id}
                                className={`
                  p-2 rounded-lg text-sm border
                  ${player.alive ? 'player-alive' : 'player-dead line-through'}
                `}
                            >
                                <span className="font-medium">{player.name}</span>
                                {!player.alive && <span className="ml-1">💀</span>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Game controls */}
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={handleRestart} className="flex-1">
                        🔄 Restart
                    </Button>
                    <Button variant="danger" onClick={handleNewGame} className="flex-1">
                        🆕 New Game
                    </Button>
                </div>
            </div>

            {/* Confirmation Modal */}
            <Modal
                isOpen={!!showConfirmModal}
                onClose={() => setShowConfirmModal(null)}
                onConfirm={() => {
                    switch (showConfirmModal?.type) {
                        case 'eliminate':
                            handleConfirmElimination();
                            break;
                        case 'noElimination':
                            handleConfirmNoElimination();
                            break;
                        case 'undo':
                            handleConfirmUndo();
                            break;
                        case 'restart':
                            handleConfirmRestart();
                            break;
                        case 'newGame':
                            handleConfirmNewGame();
                            break;
                    }
                }}
                title="Confirm Action"
                confirmText="Yes"
                confirmVariant={['eliminate', 'restart', 'newGame'].includes(showConfirmModal?.type) ? 'danger' : 'primary'}
            >
                {showConfirmModal?.message}
            </Modal>
        </div>
    );
}
