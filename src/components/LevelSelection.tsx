import React from 'react';
import { useGame } from '../context';
import { motion } from 'motion/react';
import { Lock, Star } from 'lucide-react';

export const LevelSelection: React.FC = () => {
  const { user, selectedMode, setSelectedLevel, setCurrentView, t } = useGame();

  const totalLevels = 10;
  const unlockedLevel = user?.progress[selectedMode] || 1;
  const starsRecord = user?.stars[selectedMode] || {};

  const handleSelect = (level: number) => {
    if (level <= unlockedLevel) {
      setSelectedLevel(level);
      setCurrentView('game');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex flex-col items-center justify-center p-6"
    >
      <h2 className="text-4xl font-bold mb-12 text-center tracking-tight">
        {t(selectedMode)} - {t('selectLevel')}
      </h2>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 sm:gap-6 max-w-4xl w-full">
        {Array.from({ length: totalLevels }).map((_, i) => {
          const level = i + 1;
          const isUnlocked = level <= unlockedLevel;
          const stars = starsRecord[level] || 0;

          return (
            <motion.button
              key={level}
              whileHover={isUnlocked ? { scale: 1.1, y: -5 } : {}}
              whileTap={isUnlocked ? { scale: 0.95 } : {}}
              onClick={() => handleSelect(level)}
              disabled={!isUnlocked}
              className={`relative aspect-square rounded-2xl sm:rounded-3xl flex flex-col items-center justify-center gap-1 sm:gap-3 transition-all ${
                isUnlocked 
                  ? 'btn-animated shadow-lg shadow-primary/30 cursor-pointer' 
                  : 'bg-slate-800/50 border border-slate-700 cursor-not-allowed opacity-60'
              }`}
            >
              {isUnlocked ? (
                <>
                  <span className="text-2xl sm:text-4xl font-black text-white drop-shadow-md">{level}</span>
                  <div className="flex gap-0.5 sm:gap-1">
                    {[1, 2, 3].map((star) => (
                      <Star 
                        key={star} 
                        className={`w-3 h-3 sm:w-4 sm:h-4 ${star <= stars ? 'text-yellow-300 fill-yellow-300' : 'text-white/30'}`} 
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-slate-500" />
                  <span className="text-lg sm:text-xl font-bold text-slate-500">{level}</span>
                </>
              )}
            </motion.button>
          );
        })}
      </div>
      
      <button 
        onClick={() => setCurrentView('modes')}
        className="mt-12 px-8 py-3 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
      >
        Back to Modes
      </button>
    </motion.div>
  );
};
