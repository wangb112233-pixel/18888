import React from 'react';
import {
  Volume2,
  VolumeX,
  Trophy,
  RotateCcw,
  Settings,
  HelpCircle,
  Clock,
  Sparkles,
  EyeOff,
  Bot,
  Gamepad2,
} from 'lucide-react';
import { GameMode, Difficulty, Theme } from '../types';
import { soundManager } from '../utils/audio';

interface HeaderProps {
  mode: GameMode;
  difficulty: Difficulty;
  theme: Theme;
  moves: number;
  timeSpent: number;
  timeLimit?: number;
  gemsCollected: number;
  totalGems: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onNewGame: () => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
  onOpenTutorial: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  difficulty,
  moves,
  timeSpent,
  timeLimit,
  gemsCollected,
  totalGems,
  isMuted,
  onToggleMute,
  onNewGame,
  onOpenSettings,
  onOpenStats,
  onOpenTutorial,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyName = (d: Difficulty) => {
    switch (d) {
      case 'easy':
        return '简单 (11x11)';
      case 'medium':
        return '中等 (21x21)';
      case 'hard':
        return '困难 (31x31)';
      case 'nightmare':
        return '地狱 (41x41)';
      case 'custom':
        return '自定义';
      default:
        return d;
    }
  };

  const getModeBadge = () => {
    switch (mode) {
      case 'time_attack':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Clock className="w-3.5 h-3.5" /> 限时模式
          </span>
        );
      case 'gem_collect':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Sparkles className="w-3.5 h-3.5" /> 宝石收集 ({gemsCollected}/{totalGems})
          </span>
        );
      case 'fog':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            <EyeOff className="w-3.5 h-3.5" /> 战争迷雾
          </span>
        );
      case 'ai_race':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <Bot className="w-3.5 h-3.5" /> AI 竞速对决
          </span>
        );
      case 'classic':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Gamepad2 className="w-3.5 h-3.5" /> 经典探索
          </span>
        );
    }
  };

  const remainingTime = timeLimit !== undefined ? Math.max(0, timeLimit - timeSpent) : 0;

  return (
    <header className="w-full bg-indigo-900/95 backdrop-blur-md border-b-4 border-indigo-700 text-white px-4 py-3 sticky top-0 z-20 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Brand / Title */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 text-indigo-950 flex items-center justify-center font-black shadow-[3px_3px_0px_0px_rgba(251,191,36,0.4)]">
              <Gamepad2 className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight uppercase text-yellow-400 leading-none">
                迷宫大作战
              </h1>
              <p className="text-[11px] font-extrabold text-indigo-300 uppercase tracking-wider hidden sm:block mt-0.5">
                NEON LABYRINTH • 极速解谜
              </p>
            </div>
          </div>

          {/* Mode Badge for mobile */}
          <div className="block md:hidden">{getModeBadge()}</div>
        </div>

        {/* Center: Live Stats Display */}
        <div className="flex items-center gap-3 bg-indigo-950/80 px-4 py-2 rounded-2xl border-2 border-indigo-700/80 shadow-inner text-sm">
          <div className="hidden md:block">{getModeBadge()}</div>

          <div className="h-4 w-[2px] bg-indigo-700 hidden md:block" />

          {/* Time Display */}
          <div className="flex items-center gap-1.5">
            <Clock className={`w-4 h-4 ${mode === 'time_attack' && remainingTime <= 10 ? 'text-pink-500 animate-pulse' : 'text-cyan-400'}`} />
            <span className={`font-mono font-black ${mode === 'time_attack' && remainingTime <= 10 ? 'text-pink-500 font-bold' : 'text-cyan-400'}`}>
              {mode === 'time_attack' ? formatTime(remainingTime) : formatTime(timeSpent)}
            </span>
          </div>

          <div className="h-4 w-[2px] bg-indigo-700" />

          {/* Moves Display */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-indigo-300 uppercase">步数:</span>
            <span className="font-mono font-black text-pink-400">{moves}</span>
          </div>

          {/* Difficulty Badge */}
          <div className="h-4 w-[2px] bg-indigo-700 hidden sm:block" />
          <span className="text-xs font-bold text-yellow-300/90 hidden sm:block">
            {getDifficultyName(difficulty)}
          </span>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={onNewGame}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-black text-xs uppercase shadow-[0_3px_0_0_#9d174d] active:translate-y-0.5 active:shadow-none transition-all"
            title="生成新迷宫"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>新局</span>
          </button>

          <button
            onClick={onOpenStats}
            className="p-2 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-amber-300 border-2 border-indigo-700 shadow-md transition-all active:translate-y-0.5"
            title="排行榜与战绩"
          >
            <Trophy className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-indigo-200 border-2 border-indigo-700 shadow-md transition-all active:translate-y-0.5"
            title={isMuted ? '开启音效' : '静音'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-pink-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-indigo-200 border-2 border-indigo-700 shadow-md transition-all active:translate-y-0.5"
            title="游戏设置"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenTutorial}
            className="p-2 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-indigo-200 border-2 border-indigo-700 shadow-md transition-all active:translate-y-0.5"
            title="帮助说明"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
