import React from 'react';
import { useGame } from '../context';
import { motion } from 'motion/react';
import { Trophy, Star, RefreshCw, Home, ArrowRight } from 'lucide-react';

export const Result: React.FC = () => {
  const { lastScore, setCurrentView, t, selectedMode, selectedLevel, setSelectedLevel, user } = useGame();

  if (!lastScore) return null;

  const handleNextLevel = () => {
    setSelectedLevel(selectedLevel + 1);
    setCurrentView('game');
  };

  const handleReplay = () => {
    setCurrentView('game');
  };

  const handleHome = () => {
    setCurrentView('home');
  };

  const isNextUnlocked = user?.progress[selectedMode] && user.progress[selectedMode] > selectedLevel;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="glass-panel p-6 sm:p-12 rounded-[2rem] sm:rounded-[2.5rem] max-w-lg w-full shadow-2xl relative overflow-hidden text-center">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-secondary/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="inline-flex items-center justify-center p-4 sm:p-6 btn-animated rounded-full mb-6 sm:mb-8 shadow-xl shadow-primary/30">
            <Trophy className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-black mb-2 tracking-tight">{t('levelComplete')}</h2>
          <p className="text-sm sm:text-base text-slate-400 font-medium mb-6 sm:mb-8 uppercase tracking-widest">
            {t(selectedMode)} - {t('level')} {selectedLevel}
          </p>

          <div className="flex justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            {[1, 2, 3].map((star) => (
              <motion.div
                key={star}
                initial={{ opacity: 0, scale: 0, rotate: -45 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: star * 0.2, type: 'spring', stiffness: 200 }}
              >
                <Star 
                  className={`w-10 h-10 sm:w-12 sm:h-12 ${star <= lastScore.stars ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]' : 'text-slate-700'}`} 
                />
              </motion.div>
            ))}
          </div>

          <div className="bg-slate-900/50 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 border border-white/5">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-left">
                <p className="text-slate-400 text-xs sm:text-sm uppercase tracking-wider font-semibold">{t('score')}</p>
                <p className="text-2xl sm:text-3xl font-bold text-white">{lastScore.score}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-xs sm:text-sm uppercase tracking-wider font-semibold">{t('hits')}</p>
                <p className="text-2xl sm:text-3xl font-bold text-white">{Math.floor(lastScore.score / 10)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <button
              onClick={handleHome}
              className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 sm:py-4 rounded-xl transition-all hover:scale-105"
            >
              <Home className="w-5 h-5" />
              {t('home')}
            </button>
            <button
              onClick={handleReplay}
              className="flex-1 flex items-center justify-center gap-2 btn-animated text-white font-bold py-3 sm:py-4 rounded-xl shadow-lg shadow-secondary/25 transition-all hover:scale-105"
              style={{ backgroundImage: 'linear-gradient(90deg, var(--secondary), #3b82f6, #06b6d4, var(--secondary))' }}
            >
              <RefreshCw className="w-5 h-5" />
              {t('replay')}
            </button>
            {isNextUnlocked && (
              <button
                onClick={handleNextLevel}
                className="flex-1 flex items-center justify-center gap-2 btn-animated text-white font-bold py-3 sm:py-4 rounded-xl shadow-lg shadow-primary/25 transition-all hover:scale-105"
              >
                {t('nextLevel')}
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
