import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import Button from './ui/Button';

export default function PlayerListScreen() {
    const { state, actions } = useGame();
    const [names, setNames] = useState(state.players.map(p => p.name));
    const [errors, setErrors] = useState([]);

    useEffect(() => {
        setNames(state.players.map(p => p.name));
    }, [state.players]);

    const handleNameChange = (index, value) => {
        const newNames = [...names];
        newNames[index] = value;
        setNames(newNames);
    };

    const handleAutoFill = () => {
        const newNames = state.players.map((_, i) => `Player ${i + 1}`);
        setNames(newNames);
    };

    const validateAndSubmit = () => {
        const trimmedNames = names.map(n => n.trim());
        const newErrors = [];

        // Check for empty names
        trimmedNames.forEach((name, i) => {
            if (!name) {
                newErrors[i] = 'Name required';
            }
        });

        // Check for duplicates
        const seen = new Map();
        trimmedNames.forEach((name, i) => {
            if (name) {
                const lower = name.toLowerCase();
                if (seen.has(lower)) {
                    newErrors[seen.get(lower)] = 'Duplicate name';
                    newErrors[i] = 'Duplicate name';
                } else {
                    seen.set(lower, i);
                }
            }
        });

        setErrors(newErrors);

        if (newErrors.filter(Boolean).length === 0) {
            // Update player names
            const updatedPlayers = state.players.map((p, i) => ({
                ...p,
                name: trimmedNames[i],
            }));
            actions.setPlayers(updatedPlayers);
            actions.startGame();
        }
    };

    const handleBack = () => {
        actions.setPhase('setup');
    };

    return (
        <div className="min-h-screen p-4 pb-20">
            <div className="max-w-md mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4 pt-8">
                    <button
                        onClick={handleBack}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        ← Back
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold">Player Names</h1>
                        <p className="text-gray-600 dark:text-gray-400">
                            Enter names for {state.playerCount} players
                        </p>
                    </div>
                </div>

                {/* Auto-fill button */}
                <Button variant="secondary" onClick={handleAutoFill} className="w-full">
                    Auto-fill as "Player 1, Player 2..."
                </Button>

                {/* Player name inputs */}
                <div className="card">
                    <div className="space-y-3">
                        {names.map((name, index) => (
                            <div key={index}>
                                <div className="flex items-center gap-3">
                                    <span className="w-8 h-8 flex items-center justify-center bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-full font-bold text-sm">
                                        {index + 1}
                                    </span>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => handleNameChange(index, e.target.value)}
                                        placeholder={`Player ${index + 1}`}
                                        className={`input-field flex-1 ${errors[index] ? 'border-red-500' : ''}`}
                                        maxLength={20}
                                    />
                                </div>
                                {errors[index] && (
                                    <p className="text-red-500 text-sm ml-11 mt-1">{errors[index]}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Reveal mode reminder */}
                <div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">
                            {state.revealMode === 'pass' ? '📱' : '📲'}
                        </span>
                        <div>
                            <p className="font-medium">
                                {state.revealMode === 'pass' ? 'Pass-the-Phone Mode' : 'QR Code Mode'}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {state.revealMode === 'pass'
                                    ? 'Players will pass this device to view their role privately'
                                    : 'Players will scan QR codes with their own phones'
                                }
                            </p>
                        </div>
                    </div>
                </div>

                {/* Start button */}
                <Button onClick={validateAndSubmit} size="lg" className="w-full">
                    Start Role Reveal →
                </Button>
            </div>
        </div>
    );
}
