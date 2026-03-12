import React from 'react';
import { useGame } from '../context';
import { motion } from 'motion/react';
import { GameMode } from '../types';
import { Shield, Zap, Flame } from 'lucide-react';

export const ModeSelection: React.FC = () => {
  const { setCurrentView, setSelectedMode, t } = useGame();

  const handleSelect = (mode: GameMode) => {
    setSelectedMode(mode);
    setCurrentView('levels');
  };

  const modes = [
    { id: 'beginner' as GameMode, title: t('beginner'), desc: t('beginnerDesc'), icon: Shield, color: 'from-emerald-400 to-emerald-600', shadow: 'shadow-emerald-500/30', gradient: 'linear-gradient(90deg, #34d399, #059669, #10b981, #34d399)' },
    { id: 'intermediate' as GameMode, title: t('intermediate'), desc: t('intermediateDesc'), icon: Zap, color: 'from-amber-400 to-amber-600', shadow: 'shadow-amber-500/30', gradient: 'linear-gradient(90deg, #fbbf24, #d97706, #f59e0b, #fbbf24)' },
    { id: 'advanced' as GameMode, title: t('advanced'), desc: t('advancedDesc'), icon: Flame, color: 'from-rose-500 to-rose-700', shadow: 'shadow-rose-500/30', gradient: 'linear-gradient(90deg, #f43f5e, #be123c, #e11d48, #f43f5e)' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6"
    >
      <h2 className="text-3xl sm:text-4xl font-bold mb-8 sm:mb-12 text-center tracking-tight">{t('gameModes')}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl w-full">
        {modes.map((mode) => (
          <motion.button
            key={mode.id}
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSelect(mode.id)}
            className={`relative overflow-hidden rounded-[2rem] btn-animated p-1 shadow-2xl ${mode.shadow} transition-all`}
            style={{ backgroundImage: mode.gradient }}
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
            <div className="flex flex-col items-center justify-center h-full bg-slate-900/60 backdrop-blur-md rounded-[30px] p-6 sm:p-10 gap-4 sm:gap-6 text-center">
              <div className={`p-3 sm:p-4 rounded-2xl bg-gradient-to-br ${mode.color}`}>
                <mode.icon className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-wide">{mode.title}</h3>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">{mode.desc}</p>
              <div className="mt-2 sm:mt-4 px-6 sm:px-8 py-2.5 sm:py-3 rounded-full bg-white/10 text-white font-semibold hover:bg-white/20 transition-colors">
                {t('startGame')}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};
