import React from 'react';
import { useGame } from '../context';
import { Bug, LogOut, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, setUser, setCurrentView, t } = useGame();

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-white/10 px-3 py-3 sm:px-6 sm:py-4 flex justify-between items-center gap-2">
      <div 
        className="flex items-center gap-2 cursor-pointer hover:scale-105 transition-transform shrink-0"
        onClick={() => setCurrentView('home')}
      >
        <div className="bg-primary/20 p-1.5 sm:p-2 rounded-xl">
          <Bug className="text-primary w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <span className="font-bold text-lg sm:text-xl tracking-tight hidden md:block">
          Catch The Fly
        </span>
      </div>

      <div className="flex gap-3 sm:gap-8 overflow-x-auto hide-scrollbar text-sm sm:text-base font-medium">
        <button onClick={() => setCurrentView('home')} className="hover:text-primary transition-colors whitespace-nowrap">
          {t('home')}
        </button>
        <button onClick={() => setCurrentView('leaderboard')} className="hover:text-primary transition-colors whitespace-nowrap">
          {t('leaderboard')}
        </button>
        <button onClick={() => setCurrentView('settings')} className="hover:text-primary transition-colors whitespace-nowrap">
          {t('settings')}
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {user ? (
          <div className="flex items-center gap-2 sm:gap-3 bg-card px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/5">
            <UserIcon className="w-3 h-3 sm:w-4 sm:h-4 text-secondary hidden sm:block" />
            <span className="font-medium text-xs sm:text-sm max-w-[80px] sm:max-w-none truncate">{user.username}</span>
            <button 
              onClick={() => setUser(null)}
              className="ml-1 sm:ml-2 text-white/50 hover:text-primary transition-colors"
              title={t('logout')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setCurrentView('login')}
            className="btn-animated text-white px-4 py-1.5 sm:px-6 sm:py-2 rounded-full text-sm sm:text-base font-medium transition-all hover:scale-105 shadow-lg shadow-primary/20 whitespace-nowrap"
          >
            {t('login')}
          </button>
        )}
      </div>
    </nav>
  );
};
