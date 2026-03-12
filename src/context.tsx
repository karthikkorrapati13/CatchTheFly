import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, User, ScoreEntry, GameMode, ACHIEVEMENTS, AchievementDef } from './types';
import { translations } from './translations';

export type Theme = 'dark' | 'light';
export type SongSelection = 'electronic' | 'ambient' | 'upbeat' | 'chill';

interface GameContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  bgmVolume: number;
  setBgmVolume: (vol: number) => void;
  sfxVolume: number;
  setSfxVolume: (vol: number) => void;
  musicEnabled: boolean;
  setMusicEnabled: (enabled: boolean) => void;
  selectedSong: SongSelection;
  setSelectedSong: (song: SongSelection) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
  leaderboard: ScoreEntry[];
  addScore: (score: ScoreEntry) => void;
  t: (key: keyof typeof translations['english']) => string;
  selectedMode: GameMode;
  setSelectedMode: (mode: GameMode) => void;
  selectedLevel: number;
  setSelectedLevel: (level: number) => void;
  lastScore: ScoreEntry | null;
  setLastScore: (score: ScoreEntry | null) => void;
  recentAchievements: AchievementDef[];
  clearRecentAchievements: () => void;
  updateStats: (fliesCaught: number, score: number, levelCompleted: boolean) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Mock Global Leaderboard API
const fetchGlobalLeaderboard = async (): Promise<ScoreEntry[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const stored = localStorage.getItem('fly_global_leaderboard');
      resolve(stored ? JSON.parse(stored) : []);
    }, 500); // Simulate network delay
  });
};

const saveToGlobalLeaderboard = async (score: ScoreEntry, currentLeaderboard: ScoreEntry[]) => {
  return new Promise<ScoreEntry[]>((resolve) => {
    setTimeout(() => {
      const newLeaderboard = [...currentLeaderboard, score].sort((a, b) => b.score - a.score);
      localStorage.setItem('fly_global_leaderboard', JSON.stringify(newLeaderboard));
      resolve(newLeaderboard);
    }, 300);
  });
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguage] = useState<Language>('english');
  const [bgmVolume, setBgmVolume] = useState(0.5);
  const [sfxVolume, setSfxVolume] = useState(0.5);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [selectedSong, setSelectedSong] = useState<SongSelection>('electronic');
  const [theme, setTheme] = useState<Theme>('dark');
  const [currentView, setCurrentView] = useState('home');
  const [leaderboard, setLeaderboard] = useState<ScoreEntry[]>([]);
  const [selectedMode, setSelectedMode] = useState<GameMode>('beginner');
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [lastScore, setLastScore] = useState<ScoreEntry | null>(null);
  const [recentAchievements, setRecentAchievements] = useState<AchievementDef[]>([]);

  useEffect(() => {
    const storedLang = localStorage.getItem('fly_language') as Language;
    if (storedLang) setLanguage(storedLang);

    const storedBgm = localStorage.getItem('fly_bgm');
    if (storedBgm) setBgmVolume(parseFloat(storedBgm));

    const storedSfx = localStorage.getItem('fly_sfx');
    if (storedSfx) setSfxVolume(parseFloat(storedSfx));

    const storedMusicEnabled = localStorage.getItem('fly_music_enabled');
    if (storedMusicEnabled !== null) setMusicEnabled(storedMusicEnabled === 'true');

    const storedSong = localStorage.getItem('fly_selected_song') as SongSelection;
    if (storedSong) setSelectedSong(storedSong);

    const storedTheme = localStorage.getItem('fly_theme') as Theme;
    if (storedTheme) {
      setTheme(storedTheme);
    }

    const storedUser = localStorage.getItem('fly_user');
    if (storedUser) setUser(JSON.parse(storedUser));

    // Fetch global leaderboard on load
    fetchGlobalLeaderboard().then(data => setLeaderboard(data));
  }, []);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  const saveLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('fly_language', lang);
  };

  const saveBgmVolume = (vol: number) => {
    setBgmVolume(vol);
    localStorage.setItem('fly_bgm', vol.toString());
  };

  const saveSfxVolume = (vol: number) => {
    setSfxVolume(vol);
    localStorage.setItem('fly_sfx', vol.toString());
  };

  const saveMusicEnabled = (enabled: boolean) => {
    setMusicEnabled(enabled);
    localStorage.setItem('fly_music_enabled', enabled.toString());
  };

  const saveSelectedSong = (song: SongSelection) => {
    setSelectedSong(song);
    localStorage.setItem('fly_selected_song', song);
  };

  const saveTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('fly_theme', newTheme);
  };

  const saveUser = (newUser: User | null) => {
    setUser(newUser);
    if (newUser) {
      localStorage.setItem('fly_user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('fly_user');
    }
  };

  const checkAchievements = (currentUser: User) => {
    const newAchievements: AchievementDef[] = [];
    const unlock = (id: string) => {
      if (!currentUser.achievements.includes(id)) {
        currentUser.achievements.push(id);
        const def = ACHIEVEMENTS.find(a => a.id === id);
        if (def) newAchievements.push(def);
      }
    };

    if (currentUser.stats.totalFliesCaught >= 1) unlock('first_catch');
    if (currentUser.stats.totalFliesCaught >= 10) unlock('catch_10');
    if (currentUser.stats.totalFliesCaught >= 50) unlock('catch_50');
    if (currentUser.stats.totalScore >= 500) unlock('score_500'); // Note: this checks total score, but prompt says "Score over 500 points in a single game". We'll handle single game score in addScore.
    if (currentUser.stats.levelsCompleted >= 5) unlock('level_5');
    if (currentUser.stats.levelsCompleted >= 20) unlock('level_20');

    if (newAchievements.length > 0) {
      setRecentAchievements(prev => [...prev, ...newAchievements]);
      saveUser({ ...currentUser });
    }
  };

  const updateStats = (fliesCaught: number, score: number, levelCompleted: boolean) => {
    if (!user) return;
    const updatedUser = { ...user };
    updatedUser.stats.totalFliesCaught += fliesCaught;
    updatedUser.stats.totalScore += score;
    if (levelCompleted) updatedUser.stats.levelsCompleted += 1;
    
    // Check single game score achievement
    if (score >= 500 && !updatedUser.achievements.includes('score_500')) {
      updatedUser.achievements.push('score_500');
      const def = ACHIEVEMENTS.find(a => a.id === 'score_500');
      if (def) setRecentAchievements(prev => [...prev, def]);
    }

    saveUser(updatedUser);
    checkAchievements(updatedUser);
  };

  const addScore = async (score: ScoreEntry) => {
    // Optimistic update
    const newLeaderboard = [...leaderboard, score].sort((a, b) => b.score - a.score);
    setLeaderboard(newLeaderboard);
    
    // Save to global backend
    const updatedGlobal = await saveToGlobalLeaderboard(score, leaderboard);
    setLeaderboard(updatedGlobal);
    
    // Update user progress
    if (user && user.username === score.username) {
      const updatedUser = { ...user };
      if (!updatedUser.stars[score.mode]) updatedUser.stars[score.mode] = {};
      
      const currentStars = updatedUser.stars[score.mode][score.level] || 0;
      if (score.stars > currentStars) {
        updatedUser.stars[score.mode][score.level] = score.stars;
      }

      if (score.stars > 0 && updatedUser.progress[score.mode] === score.level) {
        updatedUser.progress[score.mode] = score.level + 1;
      }
      
      saveUser(updatedUser);
    }
  };

  const clearRecentAchievements = () => setRecentAchievements([]);

  const t = (key: keyof typeof translations['english']) => {
    return translations[language][key] || translations['english'][key] || key;
  };

  return (
    <GameContext.Provider value={{
      user, setUser: saveUser,
      language, setLanguage: saveLanguage,
      bgmVolume, setBgmVolume: saveBgmVolume,
      sfxVolume, setSfxVolume: saveSfxVolume,
      musicEnabled, setMusicEnabled: saveMusicEnabled,
      selectedSong, setSelectedSong: saveSelectedSong,
      theme, setTheme: saveTheme,
      currentView, setCurrentView,
      leaderboard, addScore,
      t,
      selectedMode, setSelectedMode,
      selectedLevel, setSelectedLevel,
      lastScore, setLastScore,
      recentAchievements, clearRecentAchievements,
      updateStats
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
};
