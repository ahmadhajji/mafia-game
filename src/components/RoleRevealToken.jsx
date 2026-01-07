import { useState, useEffect, useCallback, useRef } from 'react';
import { decodeTokenSelfContained } from '../utils/tokenEncoder';
import { ROLE_DISPLAY, getRoleCardClass } from '../utils/roleAssignment';
import { isTokenViewed, markTokenViewed } from '../utils/storage';
import Button from './ui/Button';

export default function RoleRevealToken({ token }) {
    const [decoded, setDecoded] = useState(null);
    const [error, setError] = useState(null);
    const [showRole, setShowRole] = useState(false);
    const [alreadyViewed, setAlreadyViewed] = useState(false);
    const [isHolding, setIsHolding] = useState(false);
    const [holdProgress, setHoldProgress] = useState(0);
    const isHoldingRef = useRef(false);
    const animationRef = useRef(null);

    useEffect(() => {
        if (!token) {
            setError('No token provided');
            return;
        }

        try {
            const data = decodeTokenSelfContained(token);
            if (!data) {
                setError('Invalid or expired link');
                return;
            }

            setDecoded(data);

            // Check if already viewed
            if (isTokenViewed(token)) {
                setAlreadyViewed(true);
            }
        } catch (e) {
            console.error('Token decode error:', e);
            setError('Failed to decode role');
        }
    }, [token]);

    // Handle hold to reveal
    const startHold = useCallback((e) => {
        e.preventDefault();
        if (showRole || alreadyViewed) return;

        setIsHolding(true);
        isHoldingRef.current = true;
        const startTime = Date.now();

        const animate = () => {
            // Check ref to avoid stale closure
            if (!isHoldingRef.current) {
                setHoldProgress(0);
                return;
            }

            const elapsed = Date.now() - startTime;
            const progress = Math.min((elapsed / 800) * 100, 100);
            setHoldProgress(progress);

            if (progress >= 100) {
                setShowRole(true);
                setIsHolding(false);
                isHoldingRef.current = false;
                setHoldProgress(0);
                markTokenViewed(token);
            } else {
                animationRef.current = requestAnimationFrame(animate);
            }
        };

        animationRef.current = requestAnimationFrame(animate);
    }, [showRole, alreadyViewed, token]);

    const endHold = useCallback(() => {
        setIsHolding(false);
        isHoldingRef.current = false;
        setHoldProgress(0);
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
        }
    }, []);

    const handleHide = () => {
        setShowRole(false);
    };

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="text-center card max-w-sm">
                    <div className="text-4xl mb-4">❌</div>
                    <h1 className="text-xl font-bold text-red-600 mb-2">Error</h1>
                    <p className="text-gray-600 dark:text-gray-400">{error}</p>
                </div>
            </div>
        );
    }

    if (!decoded) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">Loading your role...</p>
                </div>
            </div>
        );
    }

    const roleInfo = ROLE_DISPLAY[decoded.r] || ROLE_DISPLAY.villager;
    const roleCardClass = getRoleCardClass(decoded.r);

    if (alreadyViewed && !showRole) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="text-center card max-w-sm">
                    <div className="text-4xl mb-4">👁️</div>
                    <h1 className="text-xl font-bold mb-2">Already Viewed</h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                        You have already viewed your role on this device.
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                        Player: <strong>{decoded.n}</strong>
                    </p>
                    <Button onClick={() => setShowRole(true)} variant="secondary">
                        Show Role Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-900 to-purple-900">
            {showRole ? (
                // Role revealed
                <div className="w-full max-w-sm animate-fade-in">
                    <div className={`role-card ${roleCardClass}`}>
                        <div className="text-6xl mb-4">{roleInfo.emoji}</div>
                        <h2 className="text-3xl font-extrabold mb-4">{roleInfo.name}</h2>
                        <p className="text-lg opacity-90 mb-6">{roleInfo.description}</p>
                        <div className="text-sm opacity-75 border-t border-white/20 pt-4">
                            {decoded.n}
                        </div>
                    </div>

                    <div className="mt-6 text-center">
                        <Button onClick={handleHide} variant="secondary" size="lg" className="w-full">
                            Hide Role
                        </Button>
                        <p className="text-white/60 text-sm mt-4">
                            Close this tab when done. Don't show others!
                        </p>
                    </div>
                </div>
            ) : (
                // Hidden state
                <div className="text-center">
                    <div className="mb-8">
                        <div className="text-6xl mb-4">🎭</div>
                        <h1 className="text-2xl font-bold text-white mb-2">
                            {decoded.n}
                        </h1>
                        <p className="text-white/70">
                            Your role is ready
                        </p>
                    </div>

                    <button
                        onTouchStart={startHold}
                        onTouchEnd={endHold}
                        onTouchCancel={endHold}
                        onMouseDown={startHold}
                        onMouseUp={endHold}
                        onMouseLeave={endHold}
                        className={`
              relative w-48 h-48 rounded-full mx-auto
              bg-white/20 backdrop-blur
              text-white font-bold text-lg
              flex items-center justify-center
              transform transition-transform duration-200
              ${isHolding ? 'scale-95' : 'hover:scale-105'}
              active:scale-95 select-none
              shadow-2xl
            `}
                        style={{
                            background: isHolding
                                ? `conic-gradient(from 0deg, rgba(255,255,255,0.4) ${holdProgress}%, rgba(255,255,255,0.1) ${holdProgress}%)`
                                : undefined,
                        }}
                    >
                        <div className="absolute inset-2 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
                            <span className="text-center px-4">
                                Hold to<br />Reveal
                            </span>
                        </div>
                    </button>

                    <p className="text-white/50 text-sm mt-6">
                        Hold the button for 1 second
                    </p>
                </div>
            )}
        </div>
    );
}
