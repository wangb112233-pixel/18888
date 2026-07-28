import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Cell, Position, ThemeColors, GameMode } from '../types';
import { THEMES } from '../utils/themes';

interface MazeBoardProps {
  grid: Cell[][];
  playerPos: Position;
  aiPos?: Position;
  exitPos: Position;
  theme: ThemeColors;
  mode: GameMode;
  fogRadius: number;
  hintPath: Position[];
  showHint: boolean;
  onCellClick?: (pos: Position) => void;
  gems?: Position[];
  collectedGems?: Set<string>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
}

export const MazeBoard: React.FC<MazeBoardProps> = ({
  grid,
  playerPos,
  aiPos,
  exitPos,
  theme,
  mode,
  fogRadius,
  hintPath,
  showHint,
  onCellClick,
  collectedGems = new Set(),
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number | null>(null);

  const [cellSize, setCellSize] = useState<number>(24);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 600,
    height: 600,
  });

  const rows = grid.length;
  const cols = grid[0]?.length || 1;

  // Trigger burst of particles
  const addParticles = useCallback((x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4 + 2,
        color,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.02,
      });
    }
  }, []);

  // Recalculate canvas and cell sizes on window or container resize
  const updateDimensions = useCallback(() => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;

    // Available space
    const maxW = Math.max(280, clientWidth - 24);
    const maxH = Math.max(280, clientHeight - 24);

    const calculatedCellSize = Math.max(10, Math.floor(Math.min(maxW / cols, maxH / rows)));
    
    setCellSize(calculatedCellSize);
    setDimensions({
      width: calculatedCellSize * cols,
      height: calculatedCellSize * rows,
    });
  }, [rows, cols]);

  useEffect(() => {
    updateDimensions();
    const observer = new ResizeObserver(() => {
      updateDimensions();
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [updateDimensions]);

  // Main Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPR
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;

    let time = 0;

    const render = () => {
      time += 0.03;
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Draw Background
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // 2. Draw Paths & Grid Cells
      ctx.fillStyle = theme.path;
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // 3. Draw Hint Path if active
      if (showHint && hintPath.length > 0) {
        ctx.fillStyle = theme.hint;
        for (const p of hintPath) {
          const x = p.c * cellSize + cellSize * 0.25;
          const y = p.r * cellSize + cellSize * 0.25;
          const w = cellSize * 0.5;
          ctx.beginPath();
          ctx.roundRect(x, y, w, w, w * 0.3);
          ctx.fill();
        }
      }

      // 4. Draw Walls
      ctx.strokeStyle = theme.wall;
      ctx.lineWidth = Math.max(2, Math.floor(cellSize * 0.12));
      ctx.lineCap = 'round';

      // Optional Wall Glow Effect
      if (theme.wallGlow) {
        ctx.shadowColor = theme.wallGlow;
        ctx.shadowBlur = 4;
      }

      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          const x1 = c * cellSize;
          const y1 = r * cellSize;
          const x2 = x1 + cellSize;
          const y2 = y1 + cellSize;

          if (cell.walls.top) {
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y1);
          }
          if (cell.walls.right) {
            ctx.moveTo(x2, y1);
            ctx.lineTo(x2, y2);
          }
          if (cell.walls.bottom) {
            ctx.moveTo(x1, y2);
            ctx.lineTo(x2, y2);
          }
          if (cell.walls.left) {
            ctx.moveTo(x1, y1);
            ctx.lineTo(x1, y2);
          }
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow

      // 5. Draw Gems / Collectibles
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = grid[r][c];
          const key = `${r},${c}`;
          if (cell.isGem && !collectedGems.has(key)) {
            const cx = c * cellSize + cellSize / 2;
            const cy = r * cellSize + cellSize / 2;
            const radius = Math.max(3, cellSize * 0.22);

            // Pulsing rotation star/gem
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(Math.sin(time * 3) * 0.2);

            ctx.fillStyle = theme.gem;
            ctx.shadowColor = theme.gem;
            ctx.shadowBlur = 8;

            ctx.beginPath();
            ctx.arc(0, 0, radius + Math.sin(time * 4) * 1.5, 0, Math.PI * 2);
            ctx.fill();

            // Inner highlight
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(-radius * 0.3, -radius * 0.3, radius * 0.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
          }
        }
      }

      // 6. Draw Exit / Door
      const exitX = exitPos.c * cellSize + cellSize / 2;
      const exitY = exitPos.r * cellSize + cellSize / 2;
      const exitRadius = Math.max(5, cellSize * 0.35);

      ctx.save();
      ctx.translate(exitX, exitY);

      // Pulsing exit ring
      ctx.strokeStyle = theme.exit;
      ctx.lineWidth = 3;
      ctx.shadowColor = theme.exitGlow;
      ctx.shadowBlur = 12 + Math.sin(time * 5) * 4;

      ctx.beginPath();
      ctx.arc(0, 0, exitRadius + Math.sin(time * 3) * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = theme.exit;
      ctx.beginPath();
      ctx.arc(0, 0, exitRadius * 0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 7. Draw AI Player (if AI Race Mode)
      if (aiPos) {
        const aiX = aiPos.c * cellSize + cellSize / 2;
        const aiY = aiPos.r * cellSize + cellSize / 2;
        const aiRadius = Math.max(4, cellSize * 0.3);

        ctx.save();
        ctx.fillStyle = theme.aiPlayer;
        ctx.shadowColor = theme.aiPlayer;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(aiX, aiY, aiRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // 8. Draw Player Avatar
      const playerX = playerPos.c * cellSize + cellSize / 2;
      const playerY = playerPos.r * cellSize + cellSize / 2;
      const playerRadius = Math.max(4, cellSize * 0.32);

      ctx.save();
      // Outer glow aura
      ctx.fillStyle = theme.playerGlow;
      ctx.beginPath();
      ctx.arc(playerX, playerY, playerRadius * 1.5 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Player Core
      ctx.fillStyle = theme.player;
      ctx.shadowColor = theme.player;
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.arc(playerX, playerY, playerRadius, 0, Math.PI * 2);
      ctx.fill();

      // Player Inner Light
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(playerX - playerRadius * 0.25, playerY - playerRadius * 0.25, playerRadius * 0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 9. Draw Fog of War Mask (if Fog Mode)
      if (mode === 'fog') {
        ctx.save();
        const fogGradient = ctx.createRadialGradient(
          playerX,
          playerY,
          cellSize * (fogRadius * 0.5),
          playerX,
          playerY,
          cellSize * (fogRadius + 1.2)
        );
        fogGradient.addColorStop(0, 'rgba(0,0,0,0)');
        fogGradient.addColorStop(0.7, 'rgba(3,7,18,0.92)');
        fogGradient.addColorStop(1, theme.fog);

        ctx.fillStyle = fogGradient;
        ctx.fillRect(0, 0, dimensions.width, dimensions.height);
        ctx.restore();
      }

      // 10. Draw Particles
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    dimensions,
    cellSize,
    grid,
    playerPos,
    aiPos,
    exitPos,
    theme,
    mode,
    fogRadius,
    hintPath,
    showHint,
    collectedGems,
    rows,
    cols,
  ]);

  // Handle cell clicks/taps
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !onCellClick) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const c = Math.floor(x / cellSize);
    const r = Math.floor(y / cellSize);

    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      onCellClick({ r, c });
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full flex-1 flex items-center justify-center p-2 min-h-[320px] select-none touch-none overflow-hidden"
    >
      <div
        className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 bg-slate-900 flex items-center justify-center transition-all duration-300"
        style={{
          boxShadow: `0 20px 40px -15px ${theme.wallGlow || 'rgba(0,0,0,0.5)'}`,
        }}
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="cursor-pointer block rounded-xl"
        />
      </div>
    </div>
  );
};
