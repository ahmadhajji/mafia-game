import { useState, useEffect, useCallback, useRef } from 'react';
import Button from './Button';

export default function Timer({
    duration,
    running,
    onToggle,
    onComplete,
    label = 'Timer',
}) {
    const [remaining, setRemaining] = useState(duration);
    const intervalRef = useRef(null);

    useEffect(() => {
        setRemaining(duration);
    }, [duration]);

    useEffect(() => {
        if (running && remaining > 0) {
            intervalRef.current = setInterval(() => {
                setRemaining((prev) => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current);
                        onComplete?.();
                        // Try to vibrate
                        if (navigator.vibrate) {
                            navigator.vibrate([200, 100, 200, 100, 200]);
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }

        return () => clearInterval(intervalRef.current);
    }, [running, remaining, onComplete]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = (remaining / duration) * 100;
    const isLow = remaining <= 30;
    const isCritical = remaining <= 10;

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {label}
                </span>
                <span className={`
          text-2xl font-bold tabular-nums
          ${isCritical ? 'text-red-500 animate-pulse' : isLow ? 'text-amber-500' : 'text-gray-900 dark:text-white'}
        `}>
                    {formatTime(remaining)}
                </span>
            </div>

            <div className="relative h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-3">
                <div
                    className={`
            absolute left-0 top-0 h-full transition-all duration-1000 ease-linear rounded-full
            ${isCritical ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-indigo-500'}
          `}
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="flex gap-2">
                <Button
                    variant={running ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={onToggle}
                    className="flex-1"
                >
                    {running ? '⏸ Pause' : remaining === duration ? '▶ Start' : '▶ Resume'}
                </Button>
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setRemaining(duration)}
                    disabled={remaining === duration}
                >
                    ↺ Reset
                </Button>
            </div>
        </div>
    );
}
