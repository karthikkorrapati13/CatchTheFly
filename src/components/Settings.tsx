import React from 'react';
import { useGame, SongSelection } from '../context';
import { motion } from 'motion/react';
import { Language } from '../types';
import { Settings as SettingsIcon, Volume2, Globe, Save, Music, Power } from 'lucide-react';

export const Settings: React.FC = () => {
  const { 
    language, setLanguage, 
    bgmVolume, setBgmVolume, 
    sfxVolume, setSfxVolume, 
    musicEnabled, setMusicEnabled,
    selectedSong, setSelectedSong,
    t, setCurrentView 
  } = useGame();

  const languages: { id: Language; label: string }[] = [
    { id: 'english', label: 'English' },
    { id: 'hindi', label: 'हिंदी' },
    { id: 'telugu', label: 'తెలుగు' },
    { id: 'tamil', label: 'தமிழ்' },
    { id: 'kannada', label: 'ಕನ್ನಡ' }
  ];

  const songs: { id: SongSelection; label: string }[] = [
    { id: 'electronic', label: 'AI Electronic' },
    { id: 'ambient', label: 'AI Ambient' },
    { id: 'upbeat', label: 'AI Upbeat' },
    { id: 'chill', label: 'AI Chill' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6"
    >
      <div className="glass-panel p-6 sm:p-12 rounded-[2rem] sm:rounded-[2.5rem] max-w-xl w-full shadow-2xl relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-slate-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-slate-800/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 sm:gap-4 mb-8 sm:mb-12">
            <div className="p-3 sm:p-4 bg-gradient-to-br from-slate-600 to-slate-800 rounded-2xl shadow-lg shadow-slate-500/30">
              <SettingsIcon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">{t('settings')}</h2>
          </div>

          <div className="space-y-8 sm:space-y-10">
            {/* Language */}
            <div className="space-y-4">
              <label className="flex items-center gap-2 sm:gap-3 text-slate-300 font-bold uppercase tracking-wider text-xs sm:text-sm">
                <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                {t('language')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                {languages.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={`px-3 py-2 sm:px-4 sm:py-3 rounded-xl text-sm sm:text-base font-medium transition-all ${
                      language === lang.id 
                        ? 'btn-animated text-white shadow-lg shadow-primary/25 scale-105' 
                        : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white border border-white/5'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Music Settings */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <label className="flex items-center gap-2 sm:gap-3 text-slate-300 font-bold uppercase tracking-wider text-xs sm:text-sm mb-4">
                <Music className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                Song Settings
              </label>
              
              <div className="flex items-center justify-between bg-slate-800/50 p-3 sm:p-4 rounded-xl border border-white/5">
                <span className="font-medium text-sm sm:text-base text-slate-300">Music Toggle</span>
                <button 
                  onClick={() => setMusicEnabled(!musicEnabled)}
                  className={`p-1.5 sm:p-2 rounded-lg transition-colors ${musicEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
                >
                  <Power className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-xs sm:text-sm text-slate-400 font-medium px-2">Select Song</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                  {songs.map((song) => (
                    <button
                      key={song.id}
                      onClick={() => setSelectedSong(song.id)}
                      disabled={!musicEnabled}
                      className={`px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                        !musicEnabled ? 'opacity-50 cursor-not-allowed bg-slate-800/50 text-slate-500' :
                        selectedSong === song.id 
                          ? 'bg-secondary text-white shadow-lg shadow-secondary/25' 
                          : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white border border-white/5'
                      }`}
                    >
                      {song.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* BGM Volume */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center px-2">
                  <span className="text-xs sm:text-sm text-slate-400 font-medium">Music Volume</span>
                  <span className="text-[10px] sm:text-xs font-mono text-slate-500">{Math.round(bgmVolume * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.1" 
                  value={bgmVolume}
                  onChange={(e) => setBgmVolume(parseFloat(e.target.value))}
                  disabled={!musicEnabled}
                  className={`w-full h-2 sm:h-3 bg-slate-800 rounded-full appearance-none cursor-pointer accent-secondary hover:accent-blue-400 transition-all shadow-inner ${!musicEnabled ? 'opacity-50' : ''}`}
                />
              </div>
            </div>

            {/* Game Controls */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <label className="flex items-center gap-2 sm:gap-3 text-slate-300 font-bold uppercase tracking-wider text-xs sm:text-sm mb-4">
                <SettingsIcon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
                Game Controls
              </label>

              {/* SFX Volume */}
              <div className="space-y-2">
                <div className="flex justify-between items-center px-2">
                  <span className="text-xs sm:text-sm text-slate-400 font-medium">SFX Volume</span>
                  <span className="text-[10px] sm:text-xs font-mono text-slate-500">{Math.round(sfxVolume * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.1" 
                  value={sfxVolume}
                  onChange={(e) => setSfxVolume(parseFloat(e.target.value))}
                  className="w-full h-2 sm:h-3 bg-slate-800 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 transition-all shadow-inner"
                />
              </div>
            </div>
          </div>

          <button 
            onClick={() => setCurrentView('home')}
            className="mt-8 sm:mt-12 w-full flex items-center justify-center gap-2 sm:gap-3 btn-animated text-white font-bold py-3 sm:py-4 rounded-xl shadow-lg shadow-slate-900/50 transition-all hover:scale-[1.02] active:scale-95"
            style={{ backgroundImage: 'linear-gradient(90deg, #64748b, #475569, #94a3b8, #64748b)' }}
          >
            <Save className="w-4 h-4 sm:w-5 sm:h-5" />
            {t('save')}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
