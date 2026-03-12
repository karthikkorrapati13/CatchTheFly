import React, { useState } from 'react';
import { useGame } from '../context';
import { motion } from 'motion/react';
import { GameMode } from '../types';
import { Trophy, Star, Filter, ArrowUpDown } from 'lucide-react';

export const Leaderboard: React.FC = () => {
  const { leaderboard, t } = useGame();
  const [filter, setFilter] = useState<'all' | GameMode>('all');
  const [sortBy, setSortBy] = useState<'score' | 'level'>('score');

  const filteredLeaderboard = leaderboard
    .filter(entry => filter === 'all' || entry.mode === filter)
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      return b.level - a.level || b.score - a.score;
    })
    .slice(0, 20); // Top 20 only

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col items-center p-6"
    >
      <div className="max-w-4xl w-full">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 sm:gap-6">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight flex items-center gap-3 sm:gap-4">
            <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]" />
            {t('leaderboard')}
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
            {/* Sort Dropdown */}
            <div className="flex items-center justify-center gap-2 bg-slate-800/80 p-1.5 rounded-2xl border border-white/5 shadow-inner">
              <ArrowUpDown className="w-4 h-4 text-slate-400 ml-2" />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'score' | 'level')}
                className="bg-transparent text-sm font-bold text-slate-300 outline-none pr-4 py-1 cursor-pointer"
              >
                <option value="score" className="bg-slate-800">Highest Score</option>
                <option value="level" className="bg-slate-800">Highest Level</option>
              </select>
            </div>

            {/* Mode Filter */}
            <div className="flex bg-slate-800/80 p-1.5 rounded-2xl border border-white/5 shadow-inner overflow-x-auto max-w-full hide-scrollbar">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setFilter(mode)}
                  className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold capitalize transition-all whitespace-nowrap ${
                    filter === mode 
                      ? 'btn-animated text-white shadow-lg shadow-primary/20' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {t(mode as any)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-slate-900/80 border-b border-white/5 text-slate-400 text-xs sm:text-sm uppercase tracking-wider">
                  <th className="p-3 sm:p-6 font-semibold w-16 sm:w-24 text-center">{t('rank')}</th>
                  <th className="p-3 sm:p-6 font-semibold">{t('username')}</th>
                  <th className="p-3 sm:p-6 font-semibold hidden sm:table-cell">{t('mode')}</th>
                  <th className="p-3 sm:p-6 font-semibold text-center">{t('level')}</th>
                  <th className="p-3 sm:p-6 font-semibold text-right">{t('score')}</th>
                  <th className="p-3 sm:p-6 font-semibold text-center">{t('stars')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 sm:p-12 text-center text-slate-500 font-medium text-sm sm:text-base">
                      No scores yet. Be the first!
                    </td>
                  </tr>
                ) : (
                  filteredLeaderboard.map((entry, idx) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      key={`${entry.username}-${entry.timestamp}`}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors group text-sm sm:text-base"
                    >
                      <td className="p-3 sm:p-6 text-center">
                        <span className={`inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full font-bold text-xs sm:text-sm ${
                          idx === 0 ? 'bg-yellow-400 text-yellow-900 shadow-[0_0_15px_rgba(250,204,21,0.5)]' :
                          idx === 1 ? 'bg-slate-300 text-slate-800 shadow-[0_0_15px_rgba(203,213,225,0.5)]' :
                          idx === 2 ? 'bg-amber-600 text-amber-100 shadow-[0_0_15px_rgba(217,119,6,0.5)]' :
                          'text-slate-400 bg-slate-800/50'
                        }`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="p-3 sm:p-6 font-bold text-white group-hover:text-primary transition-colors max-w-[100px] sm:max-w-none truncate">
                        {entry.username}
                      </td>
                      <td className="p-3 sm:p-6 text-slate-400 capitalize hidden sm:table-cell">
                        <span className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold ${
                          entry.mode === 'beginner' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          entry.mode === 'intermediate' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {t(entry.mode)}
                        </span>
                      </td>
                      <td className="p-3 sm:p-6 text-center font-medium text-slate-300">
                        {entry.level}
                      </td>
                      <td className="p-3 sm:p-6 text-right font-black text-white text-base sm:text-lg">
                        {entry.score.toLocaleString()}
                      </td>
                      <td className="p-3 sm:p-6">
                        <div className="flex justify-center gap-0.5 sm:gap-1">
                          {[1, 2, 3].map((star) => (
                            <Star 
                              key={star} 
                              className={`w-3 h-3 sm:w-4 sm:h-4 ${star <= entry.stars ? 'text-yellow-400 fill-yellow-400' : 'text-slate-700'}`} 
                            />
                          ))}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
