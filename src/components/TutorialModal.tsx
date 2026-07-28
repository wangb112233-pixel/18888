import React from 'react';
import { X, Gamepad2, Lightbulb, Clock, EyeOff, Sparkles, Bot, Compass } from 'lucide-react';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-indigo-950 border-4 border-indigo-700 rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-[0_10px_30px_rgba(0,0,0,0.5)] text-white p-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-indigo-800 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-black uppercase text-yellow-400">玩法与操作指南</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-indigo-300 hover:text-white border-2 border-indigo-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Control Instructions */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Gamepad2 className="w-4 h-4" /> 移动控制
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-indigo-200">
            <div className="p-3 bg-indigo-900/80 rounded-2xl border-2 border-indigo-700">
              <span className="font-black text-yellow-300 uppercase block mb-1">键盘操作</span>
              使用 <kbd className="px-1.5 py-0.5 bg-indigo-800 rounded text-yellow-300 font-mono border border-indigo-600">W A S D</kbd> 或键盘 <kbd className="px-1.5 py-0.5 bg-indigo-800 rounded text-yellow-300 font-mono border border-indigo-600">方向键</kbd> 掌控角色移动。
            </div>
            <div className="p-3 bg-indigo-900/80 rounded-2xl border-2 border-indigo-700">
              <span className="font-black text-pink-400 uppercase block mb-1">触屏/虚拟摇杆</span>
              手机触屏可点击下方虚拟 <span className="text-yellow-400 font-black">D-Pad 方向键</span> 或直接点击迷宫网格节点寻路。
            </div>
          </div>
        </div>

        {/* 2. Game Modes */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-pink-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> 玩法模式详解
          </h3>
          <div className="flex flex-col gap-2 text-xs text-indigo-200">
            <div className="p-2.5 bg-indigo-900/50 rounded-xl border-2 border-indigo-800 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">限时冲刺：</strong> 在倒计时结束前迅速寻找通路，超时将判定挑战失败。
              </div>
            </div>

            <div className="p-2.5 bg-indigo-900/50 rounded-xl border-2 border-indigo-800 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">宝石收集：</strong> 必须穿过迷宫中的各个通道，收集满所有璀璨宝石后终点出口才会激活。
              </div>
            </div>

            <div className="p-2.5 bg-indigo-900/50 rounded-xl border-2 border-indigo-800 flex items-start gap-2">
              <EyeOff className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">战争迷雾：</strong> 迷宫视线受限，仅照亮玩家角色周边，考验空间记忆力。
              </div>
            </div>

            <div className="p-2.5 bg-indigo-900/50 rounded-xl border-2 border-indigo-800 flex items-start gap-2">
              <Bot className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white">AI 竞速：</strong> 智能 AI 寻路机器人与你同时出发，争夺率先到达终点的荣誉！
              </div>
            </div>
          </div>
        </div>

        {/* 3. Helpful Tools */}
        <div className="p-3 bg-yellow-400/20 border-2 border-yellow-400/60 rounded-2xl text-xs text-yellow-200 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <strong>小贴士：</strong> 卡住时可随时点击下方的 <strong>“提示路径”</strong> 开启实时最优路径指引，或点击 <strong>“AI自动解题”</strong> 自动走完迷宫。
          </div>
        </div>

        {/* Footer */}
        <div className="border-t-2 border-indigo-800 pt-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-indigo-950 font-black text-xs uppercase shadow-[0_4px_0_0_#ca8a04] active:translate-y-0.5 active:shadow-none transition-all"
          >
            理解，开始游戏
          </button>
        </div>
      </div>
    </div>
  );
};
