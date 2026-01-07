export default function GameLog({ log, onClose }) {
    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="card max-h-64 overflow-hidden">
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold">📋 Game Log</h3>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                    ✕
                </button>
            </div>
            <div className="overflow-y-auto max-h-48 space-y-1">
                {log.length === 0 ? (
                    <p className="text-gray-500 text-sm">No events yet</p>
                ) : (
                    [...log].reverse().map((entry, i) => (
                        <div key={i} className="text-sm py-1 border-b border-gray-100 dark:border-gray-700 last:border-0">
                            <span className="text-gray-400 mr-2">{formatTime(entry.time)}</span>
                            <span>{entry.text}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
