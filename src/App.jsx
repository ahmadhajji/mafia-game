import { useMemo } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import SetupScreen from './components/SetupScreen';
import PlayerListScreen from './components/PlayerListScreen';
import RoleRevealPassPhone from './components/RoleRevealPassPhone';
import RoleRevealQR from './components/RoleRevealQR';
import RoleRevealToken from './components/RoleRevealToken';
import ModeratorController from './components/ModeratorController';
import EndScreen from './components/EndScreen';

function GameRouter() {
  const { state, actions } = useGame();

  // Check for reveal token in URL
  const revealToken = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('reveal');
  }, []);

  // If there's a reveal token, show the token reveal screen
  if (revealToken) {
    return <RoleRevealToken token={revealToken} />;
  }

  // Route based on game phase
  switch (state.phase) {
    case 'setup':
      return <SetupScreen />;
    case 'names':
      return <PlayerListScreen />;
    case 'reveal':
      return state.revealMode === 'qr' ? <RoleRevealQR /> : <RoleRevealPassPhone />;
    case 'night':
    case 'day':
    case 'voting':
      return <ModeratorController />;
    case 'end':
      return <EndScreen />;
    default:
      return <SetupScreen />;
  }
}

function DarkModeToggle() {
  const { state, actions } = useGame();

  return (
    <button
      onClick={actions.toggleDarkMode}
      className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
      aria-label="Toggle dark mode"
    >
      {state.darkMode ? '☀️' : '🌙'}
    </button>
  );
}

export default function App() {
  // Check if we're on a reveal URL (don't show dark mode toggle)
  const isRevealPage = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has('reveal');
  }, []);

  return (
    <GameProvider>
      {!isRevealPage && <DarkModeToggle />}
      <GameRouter />
    </GameProvider>
  );
}
