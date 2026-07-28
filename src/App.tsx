/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MazeConfig,
  Cell,
  Position,
  GameRecord,
  Difficulty,
  GameMode,
} from './types';
import { generateMaze } from './utils/mazeGenerator';
import { solveMazeBFS } from './utils/mazeSolver';
import { soundManager } from './utils/audio';
import { THEMES } from './utils/themes';
import { Header } from './components/Header';
import { MazeBoard } from './components/MazeBoard';
import { Controls } from './components/Controls';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { TutorialModal } from './components/TutorialModal';

const STORAGE_KEY = 'MAZE_GAME_RECORDS_V1';

export default function App() {
  // Game Configuration
  const [config, setConfig] = useState<MazeConfig>({
    rows: 11,
    cols: 11,
    difficulty: 'easy',
    algorithm: 'backtracker',
    mode: 'classic',
    theme: 'cyberpunk',
    timeLimit: 60,
    fogRadius: 2.5,
  });

  // Game Board State
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [playerPos, setPlayerPos] = useState<Position>({ r: 0, c: 0 });
  const [aiPos, setAiPos] = useState<Position | undefined>(undefined);
  const [exitPos, setExitPos] = useState<Position>({ r: 10, c: 10 });
  const [gems, setGems] = useState<Position[]>([]);
  const [collectedGems, setCollectedGems] = useState<Set<string>>(new Set());

  // Game Run Stats
  const [moves, setMoves] = useState<number>(0);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [hintPath, setHintPath] = useState<Position[]>([]);
  const [isAutoSolving, setIsAutoSolving] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Modals Visibility
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);

  // Historical Records
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [latestRecord, setLatestRecord] = useState<GameRecord | null>(null);

  // AI Path cache
  const aiPathRef = useRef<Position[]>([]);

  // Load records from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setRecords(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Initialize a new maze
  const initGame = useCallback(
    (cfg: MazeConfig) => {
      let targetGems = 0;
      if (cfg.mode === 'gem_collect') {
        targetGems = cfg.difficulty === 'easy' ? 4 : cfg.difficulty === 'medium' ? 8 : 12;
      }

      const { grid: newGrid, gems: generatedGems } = generateMaze(
        cfg.rows,
        cfg.cols,
        cfg.algorithm,
        targetGems
      );

      const startPos = { r: 0, c: 0 };
      const endPos = { r: cfg.rows - 1, c: cfg.cols - 1 };

      setGrid(newGrid);
      setPlayerPos(startPos);
      setExitPos(endPos);
      setGems(generatedGems);
      setCollectedGems(new Set());
      setMoves(0);
      setTimeSpent(0);
      setIsPlaying(true);
      setIsVictory(false);
      setShowHint(false);
      setIsAutoSolving(false);
      setHintPath([]);

      if (cfg.mode === 'ai_race') {
        setAiPos(startPos);
        aiPathRef.current = solveMazeBFS(newGrid, startPos, endPos);
      } else {
        setAiPos(undefined);
        aiPathRef.current = [];
      }
    },
    []
  );

  // Initial maze boot
  useEffect(() => {
    initGame(config);
  }, [config, initGame]);

  // Game timer loop
  useEffect(() => {
    if (!isPlaying || isVictory) return;

    const interval = setInterval(() => {
      setTimeSpent((prev) => {
        const nextTime = prev + 1;

        // Check time attack limit
        if (config.mode === 'time_attack') {
          if (config.timeLimit - nextTime <= 5 && config.timeLimit - nextTime > 0) {
            soundManager.playTimeWarning();
          } else if (nextTime >= config.timeLimit) {
            soundManager.playWallBump();
            setIsPlaying(false);
            alert('⏰ 时间已耗尽！挑战失败，请重试');
            initGame(config);
          }
        }

        return nextTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, isVictory, config, initGame]);

  // AI Race Movement loop
  useEffect(() => {
    if (!isPlaying || isVictory || config.mode !== 'ai_race' || !aiPos) return;

    const stepInterval = Math.max(200, 600 - config.rows * 10);
    const interval = setInterval(() => {
      setAiPos((currentAi) => {
        if (!currentAi) return currentAi;
        if (currentAi.r === exitPos.r && currentAi.c === exitPos.c) {
          // AI reached exit first
          setIsPlaying(false);
          soundManager.playWallBump();
          alert('🤖 AI 机器人率先到达了终点！再接再厉哦！');
          return currentAi;
        }

        const path = solveMazeBFS(grid, currentAi, exitPos);
        if (path.length > 1) {
          return path[1];
        }
        return currentAi;
      });
    }, stepInterval);

    return () => clearInterval(interval);
  }, [isPlaying, isVictory, config.mode, config.rows, aiPos, exitPos, grid]);

  // Auto solve player walk loop
  useEffect(() => {
    if (!isAutoSolving || !isPlaying || isVictory) return;

    const interval = setInterval(() => {
      setPlayerPos((curr) => {
        const path = solveMazeBFS(grid, curr, exitPos);
        if (path.length <= 1) {
          setIsAutoSolving(false);
          return curr;
        }
        const nextStep = path[1];

        // Collect gems if any
        if (grid[nextStep.r][nextStep.c].isGem) {
          const gemKey = `${nextStep.r},${nextStep.c}`;
          setCollectedGems((prev) => new Set(prev).add(gemKey));
        }

        setMoves((m) => m + 1);

        // Check victory
        if (nextStep.r === exitPos.r && nextStep.c === exitPos.c) {
          handleVictory();
          setIsAutoSolving(false);
        }

        return nextStep;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [isAutoSolving, isPlaying, isVictory, grid, exitPos]);

  // Recalculate Hint path when player moves if hint enabled
  useEffect(() => {
    if (showHint && grid.length > 0) {
      const solution = solveMazeBFS(grid, playerPos, exitPos);
      setHintPath(solution);
    }
  }, [showHint, playerPos, exitPos, grid]);

  // Victory Handler
  const handleVictory = useCallback(() => {
    setIsVictory(true);
    setIsPlaying(false);
    soundManager.playWin();

    // Calculate stars: 1 to 3 stars
    const minSteps = solveMazeBFS(grid, { r: 0, c: 0 }, exitPos).length;
    let stars = 3;
    if (moves > minSteps * 1.8) stars = 2;
    if (moves > minSteps * 2.8) stars = 1;

    const newRecord: GameRecord = {
      id: Date.now().toString(),
      difficulty: config.difficulty,
      mode: config.mode,
      timeSeconds: timeSpent,
      moves,
      gemsCollected: collectedGems.size,
      totalGems: gems.length,
      date: new Date().toLocaleDateString('zh-CN'),
      stars,
    };

    setLatestRecord(newRecord);
    setRecords((prev) => {
      const updated = [newRecord, ...prev].slice(0, 20);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });

    setIsStatsOpen(true);
  }, [grid, exitPos, moves, config.difficulty, config.mode, timeSpent, collectedGems.size, gems.length]);

  // Handle player directional movement
  const movePlayer = useCallback(
    (dir: 'top' | 'right' | 'bottom' | 'left') => {
      if (!isPlaying || isVictory || isAutoSolving) return;

      const { r, c } = playerPos;
      const currentCell = grid[r]?.[c];
      if (!currentCell) return;

      // Check wall blocking
      if (currentCell.walls[dir]) {
        soundManager.playWallBump();
        return;
      }

      let newR = r;
      let newC = c;
      if (dir === 'top') newR--;
      if (dir === 'bottom') newR++;
      if (dir === 'left') newC--;
      if (dir === 'right') newC++;

      // Boundary safety check
      if (newR < 0 || newR >= config.rows || newC < 0 || newC >= config.cols) {
        soundManager.playWallBump();
        return;
      }

      soundManager.playStep();
      const nextPos = { r: newR, c: newC };
      setPlayerPos(nextPos);
      setMoves((prev) => prev + 1);

      // Gem collection logic
      const gemKey = `${newR},${newC}`;
      if (grid[newR][newC].isGem && !collectedGems.has(gemKey)) {
        setCollectedGems((prev) => {
          const nextSet = new Set(prev).add(gemKey);
          soundManager.playGem();

          if (config.mode === 'gem_collect' && nextSet.size === gems.length) {
            soundManager.playKeyUnlock();
          }
          return nextSet;
        });
      }

      // Check exit arrival
      if (newR === exitPos.r && newC === exitPos.c) {
        if (config.mode === 'gem_collect' && collectedGems.size < gems.length) {
          soundManager.playWallBump();
          alert(`💎 门还锁着呢！先收集齐全部宝石 (${collectedGems.size}/${gems.length}) 再离开！`);
          return;
        }
        handleVictory();
      }
    },
    [
      isPlaying,
      isVictory,
      isAutoSolving,
      playerPos,
      grid,
      config.rows,
      config.cols,
      config.mode,
      collectedGems,
      gems.length,
      exitPos,
      handleVictory,
    ]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSettingsOpen || isStatsOpen || isTutorialOpen) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer('top');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer('bottom');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer('right');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, isSettingsOpen, isStatsOpen, isTutorialOpen]);

  // Click on cell to pathfind directly
  const handleCellClick = (targetPos: Position) => {
    if (!isPlaying || isVictory || isAutoSolving) return;

    // Direct neighbor step
    const dr = targetPos.r - playerPos.r;
    const dc = targetPos.c - playerPos.c;

    if (dr === -1 && dc === 0) movePlayer('top');
    else if (dr === 1 && dc === 0) movePlayer('bottom');
    else if (dr === 0 && dc === -1) movePlayer('left');
    else if (dr === 0 && dc === 1) movePlayer('right');
  };

  const themeObj = THEMES[config.theme] || THEMES.cyberpunk;

  return (
    <div
      className="w-full min-h-screen flex flex-col font-sans select-none overflow-hidden"
      style={{ backgroundColor: themeObj.bg, color: themeObj.text }}
    >
      {/* Top Header Navbar */}
      <Header
        mode={config.mode}
        difficulty={config.difficulty}
        theme={config.theme}
        moves={moves}
        timeSpent={timeSpent}
        timeLimit={config.mode === 'time_attack' ? config.timeLimit : undefined}
        gemsCollected={collectedGems.size}
        totalGems={gems.length}
        isMuted={isMuted}
        onToggleMute={() => {
          const nextMute = !isMuted;
          setIsMuted(nextMute);
          soundManager.setMuted(nextMute);
        }}
        onNewGame={() => initGame(config)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenStats={() => {
          setIsVictory(false);
          setIsStatsOpen(true);
        }}
        onOpenTutorial={() => setIsTutorialOpen(true)}
      />

      {/* Main Board Canvas Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col items-center justify-center p-2 md:p-4">
        {grid.length > 0 && (
          <MazeBoard
            grid={grid}
            playerPos={playerPos}
            aiPos={aiPos}
            exitPos={exitPos}
            theme={themeObj}
            mode={config.mode}
            fogRadius={config.fogRadius}
            hintPath={hintPath}
            showHint={showHint}
            onCellClick={handleCellClick}
            gems={gems}
            collectedGems={collectedGems}
          />
        )}
      </main>

      {/* Bottom Virtual D-Pad & Controls Toolbar */}
      <Controls
        onMove={movePlayer}
        onHintToggle={() => setShowHint((prev) => !prev)}
        onAutoSolve={() => setIsAutoSolving((prev) => !prev)}
        onRestart={() => initGame(config)}
        showHint={showHint}
        isAutoSolving={isAutoSolving}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onUpdateConfig={(newConfig) => {
          const updated = { ...config, ...newConfig };
          setConfig(updated);
        }}
      />

      {/* Stats & Victory Modal */}
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        records={records}
        isVictory={isVictory}
        latestRecord={latestRecord}
        onNextLevel={() => {
          setIsStatsOpen(false);
          // Advance difficulty or generate new maze
          let nextDifficulty: Difficulty = config.difficulty;
          let r = config.rows;
          let c = config.cols;

          if (config.difficulty === 'easy') {
            nextDifficulty = 'medium';
            r = 21;
            c = 21;
          } else if (config.difficulty === 'medium') {
            nextDifficulty = 'hard';
            r = 31;
            c = 31;
          } else if (config.difficulty === 'hard') {
            nextDifficulty = 'nightmare';
            r = 41;
            c = 41;
          }

          const newCfg = { ...config, difficulty: nextDifficulty, rows: r, cols: c };
          setConfig(newCfg);
          initGame(newCfg);
        }}
        onRestartLevel={() => {
          setIsStatsOpen(false);
          initGame(config);
        }}
      />

      {/* Tutorial Modal */}
      <TutorialModal
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />
    </div>
  );
}
