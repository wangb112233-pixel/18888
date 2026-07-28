export type Difficulty = 'easy' | 'medium' | 'hard' | 'nightmare' | 'custom';

export type Algorithm = 'backtracker' | 'prims' | 'kruskals' | 'cave';

export type GameMode = 'classic' | 'time_attack' | 'gem_collect' | 'fog' | 'ai_race';

export type Theme = 'cyberpunk' | 'dungeon' | 'forest' | 'minimal';

export interface Walls {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

export interface Cell {
  r: number;
  c: number;
  walls: Walls;
  visited: boolean;
  isGem?: boolean;
  isCollected?: boolean;
  isKey?: boolean;
  isPortal?: boolean;
}

export interface Position {
  r: number;
  c: number;
}

export interface ThemeColors {
  name: string;
  bg: string;
  wall: string;
  wallGlow?: string;
  path: string;
  player: string;
  playerGlow: string;
  aiPlayer: string;
  exit: string;
  exitGlow: string;
  gem: string;
  hint: string;
  fog: string;
  text: string;
  cardBg: string;
  cardBorder: string;
}

export interface GameRecord {
  id: string;
  difficulty: Difficulty;
  mode: GameMode;
  timeSeconds: number;
  moves: number;
  gemsCollected: number;
  totalGems: number;
  date: string;
  stars: number;
}

export interface MazeConfig {
  rows: number;
  cols: number;
  difficulty: Difficulty;
  algorithm: Algorithm;
  mode: GameMode;
  theme: Theme;
  timeLimit: number; // in seconds for time attack
  fogRadius: number; // grid radius for fog of war
}
