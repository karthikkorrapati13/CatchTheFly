/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GameProvider, useGame } from './context';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Login } from './components/Login';
import { Home } from './components/Home';
import { ModeSelection } from './components/ModeSelection';
import { LevelSelection } from './components/LevelSelection';
import { Gameplay } from './components/Gameplay';
import { Result } from './components/Result';
import { Leaderboard } from './components/Leaderboard';
import { Settings } from './components/Settings';
import { Moon, Sun } from 'lucide-react';

const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useGame();
  
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 p-2.5 sm:p-3 rounded-full bg-card border border-white/10 shadow-xl hover:scale-110 transition-transform"
      title="Toggle Theme"
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
      ) : (
        <Moon className="w-5 h-5 sm:w-6 sm:h-6 text-slate-800" />
      )}
    </button>
  );
};

const AppContent: React.FC = () => {
  const { currentView } = useGame();

  const renderView = () => {
    switch (currentView) {
      case 'login': return <Login />;
      case 'home': return <Home />;
      case 'modes': return <ModeSelection />;
      case 'levels': return <LevelSelection />;
      case 'game': return <Gameplay />;
      case 'result': return <Result />;
      case 'leaderboard': return <Leaderboard />;
      case 'settings': return <Settings />;
      default: return <Home />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text selection:bg-primary/30 relative transition-colors duration-300">
      <div 
        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat transition-opacity duration-300"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop")' }}
      />
      <div className="fixed inset-0 z-[-1] bg-overlay backdrop-blur-sm transition-colors duration-300" />
      <div className="fixed inset-0 z-[-1] bg-animated-gradient mix-blend-overlay pointer-events-none" />
      <Navbar />
      <main className="flex-1 flex flex-col relative z-0">
        {renderView()}
      </main>
      <Footer />
      <ThemeToggle />
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}
