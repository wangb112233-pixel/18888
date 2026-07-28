import React from 'react';
import { X, Check, Sliders, Palette, Shield, Cpu, Flame } from 'lucide-react';
import { Difficulty, GameMode, Theme, Algorithm, MazeConfig } from '../types';
import { THEMES } from '../utils/themes';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: MazeConfig;
  onUpdateConfig: (newConfig: Partial<MazeConfig>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
}) => {
  if (!isOpen) return null;

  const difficulties: { id: Difficulty; label: string; desc: string; size: string }[] = [
    { id: 'easy', label: '简单', desc: '新手探索', size: '11 x 11' },
    { id: 'medium', label: '中等', desc: '经典挑战', size: '21 x 21' },
    { id: 'hard', label: '困难', desc: '复杂路径', size: '31 x 31' },
    { id: 'nightmare', label: '地狱', desc: '极限探险', size: '41 x 41' },
  ];

  const modes: { id: GameMode; label: string; desc: string }[] = [
    { id: 'classic', label: '经典探索', desc: '无时间限制，安全走出迷宫' },
    { id: 'time_attack', label: '限时冲刺', desc: '在倒计时结束前到达终点' },
    { id: 'gem_collect', label: '宝石收集', desc: '收集全部宝石方可开启出口' },
    { id: 'fog', label: '战争迷雾', desc: '仅能看清玩家周围一小片区域' },
    { id: 'ai_race', label: 'AI 竞速', desc: '与算法机器人实时同台竞速' },
  ];

  const algorithms: { id: Algorithm; label: string; desc: string }[] = [
    { id: 'backtracker', label: '深度优先 (DFS)', desc: '长曲折通路，分支少' },
    { id: 'prims', label: '普里姆算法 (Prim)', desc: '大量短分支，死胡同多' },
    { id: 'kruskals', label: '克鲁斯卡尔 (Kruskal)', desc: '结构分布均衡均匀' },
    { id: 'cave', label: '天然地牢/洞穴', desc: '包含部分回路与宽敞通途' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-indigo-950 border-4 border-indigo-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-[0_10px_30px_rgba(0,0,0,0.5)] text-white p-6 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-indigo-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-black uppercase text-yellow-400">迷宫参数设置</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-indigo-300 hover:text-white border-2 border-indigo-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Theme Selector */}
        <div>
          <label className="flex items-center gap-2 text-sm font-black uppercase text-pink-400 mb-3">
            <Palette className="w-4 h-4 text-pink-400" /> 视觉主题
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(Object.keys(THEMES) as Theme[]).map((t) => {
              const themeObj = THEMES[t];
              const isSelected = config.theme === t;
              return (
                <button
                  key={t}
                  onClick={() => onUpdateConfig({ theme: t })}
                  className={`p-3 rounded-2xl border-2 text-left transition-all flex flex-col gap-2 relative ${
                    isSelected
                      ? 'border-yellow-400 bg-yellow-400/20 shadow-[0_3px_0_0_#ca8a04]'
                      : 'border-indigo-800 bg-indigo-900/60 hover:bg-indigo-900'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-black ${isSelected ? 'text-yellow-300' : 'text-indigo-200'}`}>
                      {themeObj.name.split(' ')[0]}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-yellow-400 stroke-[3]" />}
                  </div>
                  {/* Color dots preview */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: themeObj.bg }} />
                    <div className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: themeObj.wall }} />
                    <div className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: themeObj.player }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Difficulty */}
        <div>
          <label className="flex items-center gap-2 text-sm font-black uppercase text-yellow-400 mb-3">
            <Flame className="w-4 h-4 text-yellow-400" /> 难度与尺寸
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {difficulties.map((d) => {
              const isSelected = config.difficulty === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => {
                    let r = 11;
                    let c = 11;
                    if (d.id === 'medium') {
                      r = 21;
                      c = 21;
                    } else if (d.id === 'hard') {
                      r = 31;
                      c = 31;
                    } else if (d.id === 'nightmare') {
                      r = 41;
                      c = 41;
                    }
                    onUpdateConfig({ difficulty: d.id, rows: r, cols: c });
                  }}
                  className={`p-3 rounded-2xl border-2 text-left transition-all relative ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-400/20 shadow-[0_3px_0_0_#0891b2]'
                      : 'border-indigo-800 bg-indigo-900/60 hover:bg-indigo-900'
                  }`}
                >
                  <div className="text-xs font-black text-white">{d.label}</div>
                  <div className="text-[11px] text-cyan-300 font-mono font-bold mt-0.5">{d.size}</div>
                  <div className="text-[10px] text-indigo-300 font-medium mt-1">{d.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Game Mode */}
        <div>
          <label className="flex items-center gap-2 text-sm font-black uppercase text-emerald-400 mb-3">
            <Shield className="w-4 h-4 text-emerald-400" /> 玩法模式
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {modes.map((m) => {
              const isSelected = config.mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => onUpdateConfig({ mode: m.id })}
                  className={`p-3 rounded-2xl border-2 text-left transition-all ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-400/20 shadow-[0_3px_0_0_#059669]'
                      : 'border-indigo-800 bg-indigo-900/60 hover:bg-indigo-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{m.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />}
                  </div>
                  <div className="text-[11px] text-indigo-300 font-medium mt-1">{m.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Generation Algorithm */}
        <div>
          <label className="flex items-center gap-2 text-sm font-black uppercase text-cyan-400 mb-3">
            <Cpu className="w-4 h-4 text-cyan-400" /> 迷宫生成算法
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {algorithms.map((a) => {
              const isSelected = config.algorithm === a.id;
              return (
                <button
                  key={a.id}
                  onClick={() => onUpdateConfig({ algorithm: a.id })}
                  className={`p-3 rounded-2xl border-2 text-left transition-all ${
                    isSelected
                      ? 'border-pink-500 bg-pink-500/20 shadow-[0_3px_0_0_#9d174d]'
                      : 'border-indigo-800 bg-indigo-900/60 hover:bg-indigo-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{a.label}</span>
                    {isSelected && <Check className="w-4 h-4 text-pink-400 stroke-[3]" />}
                  </div>
                  <div className="text-[11px] text-indigo-300 font-medium mt-1">{a.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-indigo-800 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-black text-xs uppercase shadow-[0_4px_0_0_#9d174d] active:translate-y-0.5 active:shadow-none transition-all"
          >
            保存并返回游戏
          </button>
        </div>
      </div>
    </div>
  );
};
