import React from 'react';
import { useGame } from '../context';
import { motion } from 'motion/react';
import { Play, Trophy, Settings } from 'lucide-react';

export const Home: React.FC = () => {
  const { setCurrentView, t, user } = useGame();

  const handleNavigation = (view: string) => {
    if (!user && view !== 'settings') {
      setCurrentView('login');
    } else {
      setCurrentView(view);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 text-center"
    >
      <div className="max-w-3xl w-full space-y-8 sm:space-y-12">
        <div className="space-y-4 sm:space-y-6">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent drop-shadow-2xl">
            {t('title')}
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-slate-400 font-light max-w-2xl mx-auto leading-relaxed px-2">
            {t('description')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full">
          <button
            onClick={() => handleNavigation('modes')}
            className="group relative overflow-hidden rounded-3xl btn-animated p-1"
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="flex flex-col items-center justify-center h-full bg-slate-900/40 backdrop-blur-sm rounded-[22px] p-6 sm:p-8 gap-3 sm:gap-4">
              <Play className="w-10 h-10 sm:w-12 sm:h-12 text-white" fill="currentColor" />
              <span className="text-lg sm:text-xl font-bold text-white tracking-wide">{t('startGame')}</span>
            </div>
          </button>

          <button
            onClick={() => handleNavigation('leaderboard')}
            className="group relative overflow-hidden rounded-3xl btn-animated p-1"
            style={{ backgroundImage: 'linear-gradient(90deg, var(--secondary), #3b82f6, #06b6d4, var(--secondary))' }}
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="flex flex-col items-center justify-center h-full bg-slate-900/40 backdrop-blur-sm rounded-[22px] p-6 sm:p-8 gap-3 sm:gap-4">
              <Trophy className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              <span className="text-lg sm:text-xl font-bold text-white tracking-wide">{t('leaderboard')}</span>
            </div>
          </button>

          <button
            onClick={() => handleNavigation('settings')}
            className="group relative overflow-hidden rounded-3xl btn-animated p-1"
            style={{ backgroundImage: 'linear-gradient(90deg, #64748b, #475569, #94a3b8, #64748b)' }}
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="flex flex-col items-center justify-center h-full bg-slate-900/40 backdrop-blur-sm rounded-[22px] p-6 sm:p-8 gap-3 sm:gap-4">
              <Settings className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              <span className="text-lg sm:text-xl font-bold text-white tracking-wide">{t('settings')}</span>
            </div>
          </button>
        </div>
      </div>
    </motion.div>
  );
};
