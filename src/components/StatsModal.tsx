import React, { useMemo } from 'react';
import { X, Trophy, Star, Clock, Footprints, Sparkles, RotateCcw, ArrowRight, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { GameRecord, Difficulty, GameMode } from '../types';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: GameRecord[];
  isVictory?: boolean;
  latestRecord?: GameRecord | null;
  onNextLevel?: () => void;
  onRestartLevel?: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  records,
  isVictory = false,
  latestRecord,
  onNextLevel,
  onRestartLevel,
}) => {
  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyText = (d: Difficulty) => {
    switch (d) {
      case 'easy':
        return '简单';
      case 'medium':
        return '中等';
      case 'hard':
        return '困难';
      case 'nightmare':
        return '地狱';
      default:
        return d;
    }
  };

  const getModeText = (m: GameMode) => {
    switch (m) {
      case 'classic':
        return '经典探索';
      case 'time_attack':
        return '限时冲刺';
      case 'gem_collect':
        return '宝石收集';
      case 'fog':
        return '战争迷雾';
      case 'ai_race':
        return 'AI 竞速';
      default:
        return m;
    }
  };

  // Prepare chart data: chronological order (oldest to newest, up to 20 games)
  const chartData = useMemo(() => {
    return [...records].reverse().map((rec, index) => ({
      gameNum: index + 1,
      name: `第${index + 1}局`,
      timeSeconds: rec.timeSeconds,
      timeFormatted: formatTime(rec.timeSeconds),
      moves: rec.moves,
      difficulty: getDifficultyText(rec.difficulty),
      mode: getModeText(rec.mode),
      date: rec.date,
      stars: rec.stars,
    }));
  }, [records]);

  // Custom Tooltip for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-indigo-950/95 border-2 border-indigo-600 p-3 rounded-2xl shadow-2xl text-xs flex flex-col gap-1.5 z-50">
          <div className="flex items-center justify-between gap-4 border-b border-indigo-800 pb-1">
            <span className="font-black text-yellow-400">{data.name}</span>
            <span className="text-[10px] text-indigo-300 font-mono">{data.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white font-black">{data.mode}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-800 text-yellow-300 font-bold border border-indigo-700">
              {data.difficulty}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 mt-0.5">
            <span className="text-indigo-300 font-bold">用时:</span>
            <span className="font-mono font-black text-cyan-300">{data.timeFormatted}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-indigo-300 font-bold">步数:</span>
            <span className="font-mono font-black text-emerald-300">{data.moves} 步</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-indigo-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-indigo-950 border-4 border-indigo-700 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-[0_10px_30px_rgba(0,0,0,0.5)] text-white p-6 flex flex-col gap-6 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-indigo-300 hover:text-white border-2 border-indigo-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* VICTORY CELEBRATION CARD */}
        {isVictory && latestRecord ? (
          <div className="flex flex-col items-center text-center gap-4 py-2">
            <div className="w-20 h-20 rounded-2xl bg-yellow-400 text-indigo-950 flex items-center justify-center shadow-[0_6px_0_0_#ca8a04] animate-bounce">
              <Trophy className="w-11 h-11 stroke-[2.5]" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-yellow-400 uppercase tracking-tight">
                顺利通过迷宫！
              </h2>
              <p className="text-xs font-bold text-indigo-300 uppercase mt-1">
                {getModeText(latestRecord.mode)} • {getDifficultyText(latestRecord.difficulty)}
              </p>
            </div>

            {/* Stars Rating */}
            <div className="flex items-center gap-2 my-1">
              {[1, 2, 3].map((starIndex) => (
                <Star
                  key={starIndex}
                  className={`w-9 h-9 transition-all duration-300 ${
                    starIndex <= latestRecord.stars
                      ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_2px_8px_rgba(250,204,21,0.8)] scale-110'
                      : 'text-indigo-800 fill-indigo-900'
                  }`}
                />
              ))}
            </div>

            {/* Match Stats Grid */}
            <div className="grid grid-cols-3 gap-3 w-full my-2">
              <div className="bg-indigo-900/80 border-2 border-indigo-700 rounded-2xl p-3 flex flex-col items-center">
                <Clock className="w-4 h-4 text-cyan-400 mb-1" />
                <span className="text-[10px] font-bold text-indigo-300 uppercase">用时</span>
                <span className="text-sm font-black font-mono text-cyan-300">
                  {formatTime(latestRecord.timeSeconds)}
                </span>
              </div>

              <div className="bg-indigo-900/80 border-2 border-indigo-700 rounded-2xl p-3 flex flex-col items-center">
                <Footprints className="w-4 h-4 text-emerald-400 mb-1" />
                <span className="text-[10px] font-bold text-indigo-300 uppercase">移步次数</span>
                <span className="text-sm font-black font-mono text-emerald-300">
                  {latestRecord.moves}
                </span>
              </div>

              <div className="bg-indigo-900/80 border-2 border-indigo-700 rounded-2xl p-3 flex flex-col items-center">
                <Sparkles className="w-4 h-4 text-pink-400 mb-1" />
                <span className="text-[10px] font-bold text-indigo-300 uppercase">收集宝石</span>
                <span className="text-sm font-black font-mono text-pink-400">
                  {latestRecord.gemsCollected}/{latestRecord.totalGems}
                </span>
              </div>
            </div>

            {/* Trend Chart in Victory view */}
            {chartData.length > 0 && (
              <div className="w-full bg-indigo-900/60 border-2 border-indigo-800 rounded-2xl p-3 flex flex-col gap-2 mt-1">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-cyan-300">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    <span>近 20 局通关用时趋势 (秒)</span>
                  </div>
                  <span className="text-[10px] text-indigo-300 font-bold">越低越快 ⚡</span>
                </div>
                <div className="w-full h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="timeGradientVictory" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#3730A3" opacity={0.5} />
                      <XAxis
                        dataKey="name"
                        stroke="#818CF8"
                        tick={{ fill: '#A5B4FC', fontSize: 10 }}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#818CF8"
                        tick={{ fill: '#A5B4FC', fontSize: 10 }}
                        tickLine={false}
                        domain={[0, 'auto']}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="timeSeconds"
                        stroke="#06B6D4"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#timeGradientVictory)"
                        dot={{ fill: '#FACC15', r: 4, strokeWidth: 2, stroke: '#06B6D4' }}
                        activeDot={{ r: 6, fill: '#EC4899', stroke: '#FFF', strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex items-center gap-3 w-full mt-2">
              <button
                onClick={onRestartLevel}
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-indigo-200 font-black text-xs uppercase transition-all flex items-center justify-center gap-2 border-2 border-indigo-700 shadow-md active:translate-y-0.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重玩本关</span>
              </button>

              <button
                onClick={onNextLevel}
                className="flex-1 py-3 px-4 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-indigo-950 font-black text-xs uppercase transition-all flex items-center justify-center gap-2 shadow-[0_4px_0_0_#ca8a04] active:translate-y-0.5 active:shadow-none"
              >
                <span>下一关卡</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        ) : (
          /* HISTORICAL RECORDS LIST & CHART */
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b-2 border-indigo-800 pb-3">
              <Trophy className="w-6 h-6 text-yellow-400" />
              <h2 className="text-xl font-black uppercase text-yellow-400">通关记录与荣誉榜</h2>
            </div>

            {records.length === 0 ? (
              <div className="text-center py-8 text-indigo-300 font-bold text-sm">
                尚无历史通关记录，快去挑战第一个迷宫吧！
              </div>
            ) : (
              <>
                {/* Recharts Completion Time Trend Section */}
                <div className="w-full bg-indigo-900/60 border-2 border-indigo-800 rounded-2xl p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-1.5 text-xs font-black uppercase text-cyan-300">
                      <TrendingUp className="w-4 h-4 text-cyan-400" />
                      <span>近 {chartData.length} 局通关用时趋势 (秒)</span>
                    </div>
                    <span className="text-[10px] text-indigo-300 font-bold">数值越低性能越优秀 ⚡</span>
                  </div>
                  <div className="w-full h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="timeGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.6} />
                            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#3730A3" opacity={0.5} />
                        <XAxis
                          dataKey="name"
                          stroke="#818CF8"
                          tick={{ fill: '#A5B4FC', fontSize: 10 }}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#818CF8"
                          tick={{ fill: '#A5B4FC', fontSize: 10 }}
                          tickLine={false}
                          domain={[0, 'auto']}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="timeSeconds"
                          stroke="#06B6D4"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#timeGradient)"
                          dot={{ fill: '#FACC15', r: 4, strokeWidth: 2, stroke: '#06B6D4' }}
                          activeDot={{ r: 6, fill: '#EC4899', stroke: '#FFF', strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* List of Game Records */}
                <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-indigo-900/60 border-2 border-indigo-800 text-xs hover:border-indigo-700 transition-colors"
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 font-black text-white">
                          <span>{getModeText(rec.mode)}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-800 text-yellow-300 font-bold border border-indigo-700">
                            {getDifficultyText(rec.difficulty)}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-indigo-300">{rec.date}</span>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-mono text-cyan-300 font-black">{formatTime(rec.timeSeconds)}</div>
                          <div className="text-[10px] text-indigo-300 font-bold">{rec.moves} 步</div>
                        </div>

                        <div className="flex items-center text-yellow-400">
                          <Star className="w-4 h-4 fill-yellow-400" />
                          <span className="ml-1 font-black">{rec.stars}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

