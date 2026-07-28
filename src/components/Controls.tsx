import React from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Bot,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface ControlsProps {
  onMove: (dir: 'top' | 'right' | 'bottom' | 'left') => void;
  onHintToggle: () => void;
  onAutoSolve: () => void;
  onRestart: () => void;
  showHint: boolean;
  isAutoSolving: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  onMove,
  onHintToggle,
  onAutoSolve,
  onRestart,
  showHint,
  isAutoSolving,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-3 bg-indigo-950/90 backdrop-blur-md border-t-2 border-indigo-800 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
      {/* Left Action Toolbar */}
      <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start w-full sm:w-auto">
        <button
          onClick={onHintToggle}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black uppercase transition-all border-2 shadow-md active:translate-y-0.5 ${
            showHint
              ? 'bg-yellow-400 text-indigo-950 border-yellow-300 shadow-[0_3px_0_0_#ca8a04]'
              : 'bg-indigo-900 text-indigo-200 border-indigo-700 hover:bg-indigo-800'
          }`}
        >
          <Lightbulb className={`w-4 h-4 ${showHint ? 'text-indigo-950 fill-indigo-950' : 'text-amber-400'}`} />
          <span>{showHint ? '隐藏路线' : '提示路径'}</span>
        </button>

        <button
          onClick={onAutoSolve}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black uppercase transition-all border-2 shadow-md active:translate-y-0.5 ${
            isAutoSolving
              ? 'bg-cyan-400 text-indigo-950 border-cyan-300 animate-pulse shadow-[0_3px_0_0_#0891b2]'
              : 'bg-indigo-900 text-indigo-200 border-indigo-700 hover:bg-indigo-800'
          }`}
        >
          <Bot className={`w-4 h-4 ${isAutoSolving ? 'text-indigo-950' : 'text-cyan-400'}`} />
          <span>{isAutoSolving ? 'AI演示中...' : 'AI自动解题'}</span>
        </button>

        <button
          onClick={onRestart}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black uppercase bg-indigo-900 hover:bg-indigo-800 text-indigo-200 border-2 border-indigo-700 transition-all shadow-md active:translate-y-0.5"
        >
          <RotateCcw className="w-4 h-4 text-pink-400" />
          <span>重玩本局</span>
        </button>
      </div>

      {/* Middle: Keyboard Shortcut Tips */}
      <div className="hidden lg:flex items-center gap-2 text-xs text-indigo-300 bg-indigo-900/80 px-3.5 py-2 rounded-xl border-2 border-indigo-800 font-bold">
        <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
        <span>支持键盘 <kbd className="px-1.5 py-0.5 bg-indigo-800 text-yellow-300 rounded font-mono border border-indigo-700">WASD</kbd> / <kbd className="px-1.5 py-0.5 bg-indigo-800 text-yellow-300 rounded font-mono border border-indigo-700">方向键</kbd> 移动</span>
      </div>

      {/* Right: Virtual D-Pad for Mobile & Touch */}
      <div className="relative w-36 h-36 flex items-center justify-center shrink-0 my-1 sm:my-0">
        <div className="absolute inset-0 bg-indigo-900 rounded-full border-4 border-indigo-700 shadow-xl" />

        {/* UP */}
        <button
          onClick={() => onMove('top')}
          className="absolute top-1 p-2.5 bg-indigo-800 hover:bg-pink-500 active:bg-pink-600 text-white font-bold active:scale-95 rounded-t-xl rounded-b-md border-b-4 border-indigo-950 transition-all shadow-md z-10"
          aria-label="向上移动"
        >
          <ChevronUp className="w-5 h-5 stroke-[3]" />
        </button>

        {/* LEFT */}
        <button
          onClick={() => onMove('left')}
          className="absolute left-1 p-2.5 bg-indigo-800 hover:bg-pink-500 active:bg-pink-600 text-white font-bold active:scale-95 rounded-l-xl rounded-r-md border-r-4 border-indigo-950 transition-all shadow-md z-10"
          aria-label="向左移动"
        >
          <ChevronLeft className="w-5 h-5 stroke-[3]" />
        </button>

        {/* CENTER DECORATION */}
        <div className="w-7 h-7 bg-indigo-950 rounded-full border-2 border-indigo-700 flex items-center justify-center z-0">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-ping" />
        </div>

        {/* RIGHT */}
        <button
          onClick={() => onMove('right')}
          className="absolute right-1 p-2.5 bg-indigo-800 hover:bg-pink-500 active:bg-pink-600 text-white font-bold active:scale-95 rounded-r-xl rounded-l-md border-l-4 border-indigo-950 transition-all shadow-md z-10"
          aria-label="向右移动"
        >
          <ChevronRight className="w-5 h-5 stroke-[3]" />
        </button>

        {/* DOWN */}
        <button
          onClick={() => onMove('bottom')}
          className="absolute bottom-1 p-2.5 bg-indigo-800 hover:bg-pink-500 active:bg-pink-600 text-white font-bold active:scale-95 rounded-b-xl rounded-t-md border-t-4 border-indigo-950 transition-all shadow-md z-10"
          aria-label="向下移动"
        >
          <ChevronDown className="w-5 h-5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
