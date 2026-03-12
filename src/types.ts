export type Language = 'english' | 'telugu' | 'hindi' | 'tamil' | 'kannada';
export type GameMode = 'beginner' | 'intermediate' | 'advanced';

export interface UserStats {
  totalFliesCaught: number;
  totalScore: number;
  levelsCompleted: number;
}

export interface User {
  username: string;
  progress: Record<GameMode, number>; // highest unlocked level per mode
  stars: Record<GameMode, Record<number, number>>; // stars per level
  achievements: string[];
  stats: UserStats;
}

export interface ScoreEntry {
  username: string;
  mode: GameMode;
  level: number;
  score: number;
  stars: number;
  timestamp: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_catch', title: 'First Catch', description: 'Caught your very first fly!', icon: '🪰' },
  { id: 'catch_10', title: 'Fly Hunter', description: 'Catch 10 flies in total.', icon: '🥉' },
  { id: 'catch_50', title: 'Exterminator', description: 'Catch 50 flies in total.', icon: '🥇' },
  { id: 'score_500', title: 'High Scorer', description: 'Score over 500 points in a single game.', icon: '⭐' },
  { id: 'level_5', title: 'Getting Serious', description: 'Complete 5 levels.', icon: '🔥' },
  { id: 'level_20', title: 'Arcade Master', description: 'Complete 20 levels.', icon: '👑' },
];
