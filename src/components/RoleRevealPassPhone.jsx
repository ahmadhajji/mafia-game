import { useState, useEffect, useCallback, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { ROLE_DISPLAY, getRoleCardClass } from '../utils/roleAssignment';
import Button from './ui/Button';

export default function RoleRevealPassPhone() {
    const { state, actions } = useGame();
    const [showRole, setShowRole] = useState(false);
    const [isHolding, setIsHolding] = useState(false);
    const [holdProgress, setHoldProgress] = useState(0);
    const holdTimerRef = useRef(null);
    const holdStartRef = useRef(null);
    const isHoldingRef = useRef(false); // Use ref for animation loop check

    const currentPlayer = state.players[state.currentPlayerIndex];
    const isLastPlayer = state.currentPlayerIndex === state.players.length - 1;

    // Reset when player changes
    useEffect(() => {
        setShowRole(false);
        setIsHolding(false);
        setHoldProgress(0);
        isHoldingRef.current = false;
    }, [state.currentPlayerIndex]);

    // Hide on window blur
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setShowRole(false);
            }
        };

        const handleBlur = () => {
            setShowRole(false);
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
        };
    }, []);

    // Handle hold to reveal
    const startHold = useCallback((e) => {
        e.preventDefault();
        if (showRole) return;

        setIsHolding(true);
        isHoldingRef.current = true;
        holdStartRef.current = Date.now();

        const animateProgress = () => {
            // Check ref instead of state (avoids stale closure)
            if (!isHoldingRef.current) {
                setHoldProgress(0);
                return;
            }

            const elapsed = Date.now() - holdStartRef.current;
            const progress = Math.min((elapsed / 800) * 100, 100);
            setHoldProgress(progress);

            if (progress >= 100) {
                setShowRole(true);
                setIsHolding(false);
                isHoldingRef.current = false;
                setHoldProgress(0);
                actions.markPlayerRevealed(state.currentPlayerIndex);
            } else {
                holdTimerRef.current = requestAnimationFrame(animateProgress);
            }
        };

        holdTimerRef.current = requestAnimationFrame(animateProgress);
    }, [showRole, state.currentPlayerIndex, actions]);

    const endHold = useCallback(() => {
        setIsHolding(false);
        isHoldingRef.current = false;
        setHoldProgress(0);
        if (holdTimerRef.current) {
            cancelAnimationFrame(holdTimerRef.current);
        }
    }, []);

    const handleHide = () => {
        setShowRole(false);
    };

    const handleNext = () => {
        actions.nextPlayerReveal();
    };

    const roleInfo = ROLE_DISPLAY[currentPlayer?.role] || ROLE_DISPLAY.villager;
    const roleCardClass = getRoleCardClass(currentPlayer?.role);

    if (!currentPlayer) return null;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            {/* Progress indicator */}
            <div className="absolute top-4 left-0 right-0">
                <div className="max-w-xs mx-auto">
                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
                        <span>Player {state.currentPlayerIndex + 1} of {state.players.length}</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-500 transition-all duration-300"
                            style={{ width: `${((state.currentPlayerIndex + 1) / state.players.length) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {showRole ? (
                // Role revealed
                <div className="w-full max-w-sm animate-fade-in">
                    <div className={`role-card ${roleCardClass}`}>
                        <div className="text-6xl mb-4">{roleInfo.emoji}</div>
                        <h2 className="text-3xl font-extrabold mb-4">{roleInfo.name}</h2>
                        <p className="text-lg opacity-90 mb-6">{roleInfo.description}</p>
                        <div className="text-sm opacity-75 border-t border-white/20 pt-4">
                            {currentPlayer.name}
                        </div>
                    </div>

                    <div className="mt-8 space-y-3">
                        <Button onClick={handleHide} variant="secondary" size="lg" className="w-full">
                            Hide Role
                        </Button>
                    </div>
                </div>
            ) : (
                // Hidden state
                <div className="w-full max-w-sm text-center">
                    <div className="mb-8">
                        <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-4xl">👤</span>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">
                            {currentPlayer.name}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Hand the device to this player
                        </p>
                    </div>

                    {!state.players[state.currentPlayerIndex]?.revealed ? (
                        // Reveal button
                        <div className="relative">
                            <button
                                onTouchStart={startHold}
                                onTouchEnd={endHold}
                                onTouchCancel={endHold}
                                onMouseDown={startHold}
                                onMouseUp={endHold}
                                onMouseLeave={endHold}
                                className={`
                  relative w-48 h-48 rounded-full mx-auto
                  bg-gradient-to-br from-indigo-500 to-purple-600
                  text-white font-bold text-lg
                  flex items-center justify-center
                  transform transition-transform duration-200
                  ${isHolding ? 'scale-95' : 'hover:scale-105'}
                  active:scale-95 select-none
                  shadow-2xl reveal-pulse
                `}
                                style={{
                                    background: isHolding
                                        ? `conic-gradient(from 0deg, #6366f1 ${holdProgress}%, #1f2937 ${holdProgress}%)`
                                        : undefined,
                                }}
                            >
                                <div className="absolute inset-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                                    <span className="text-center px-4">
                                        Hold to<br />Reveal Role
                                    </span>
                                </div>
                            </button>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                                Hold the button for 1 second
                            </p>
                        </div>
                    ) : (
                        // Already revealed, show next button
                        <div className="space-y-4">
                            <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-xl">
                                <span className="text-green-600 dark:text-green-400 font-medium">
                                    ✓ Role has been revealed
                                </span>
                            </div>
                            <Button onClick={handleNext} size="lg" className="w-full">
                                {isLastPlayer ? 'Start Game →' : 'Next Player →'}
                            </Button>
                        </div>
                    )}

                    {state.players[state.currentPlayerIndex]?.revealed && !showRole && (
                        <div className="mt-4">
                            <Button onClick={() => setShowRole(true)} variant="secondary" size="sm">
                                Show Role Again
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Only show next after hide when role was revealed */}
            {showRole === false && state.players[state.currentPlayerIndex]?.revealed && (
                <div className="fixed bottom-4 left-4 right-4">
                    <Button onClick={handleNext} size="lg" className="w-full max-w-sm mx-auto block">
                        {isLastPlayer ? 'Start Game →' : 'Next Player →'}
                    </Button>
                </div>
            )}
        </div>
    );
}
