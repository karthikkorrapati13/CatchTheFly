import React, { useState } from 'react';
import { useGame } from '../context';
import { motion } from 'motion/react';
import { Bug, User } from 'lucide-react';

export const Login: React.FC = () => {
  const { setUser, setCurrentView, t, leaderboard } = useGame();
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError(t('enterUsername'));
      return;
    }

    setUser({
      username,
      progress: { beginner: 1, intermediate: 1, advanced: 1 },
      stars: { beginner: {}, intermediate: {}, advanced: {} },
      achievements: [],
      stats: {
        totalFliesCaught: 0,
        totalScore: 0,
        levelsCompleted: 0
      }
    });
    setCurrentView('home');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex items-center justify-center p-4"
    >
      <div className="glass-panel p-8 sm:p-12 rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-secondary/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="bg-gradient-to-br from-primary to-orange-500 p-4 rounded-2xl mb-6 shadow-lg shadow-primary/30">
            <Bug className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-3xl font-bold mb-2 tracking-tight">{t('title')}</h1>
          <p className="text-slate-400 mb-8">{t('subtitle')}</p>

          <form onSubmit={handleLogin} className="w-full space-y-6">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-inner"
                placeholder={t('username')}
              />
            </div>
            
            {error && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="text-primary text-sm font-medium"
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              className="w-full btn-animated text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2"
            >
              {t('startGame')}
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};
