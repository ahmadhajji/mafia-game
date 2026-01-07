export default function Toggle({ enabled, onChange, label, description }) {
    return (
        <div className="flex items-center justify-between py-2">
            <div className="flex-1">
                <span className="font-medium text-gray-900 dark:text-white">{label}</span>
                {description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => onChange(!enabled)}
                className={`toggle-switch ${enabled ? 'toggle-switch-enabled' : 'toggle-switch-disabled'}`}
            >
                <span
                    className={`toggle-knob ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
                />
            </button>
        </div>
    );
}
