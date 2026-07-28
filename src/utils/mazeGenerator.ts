import { Cell, Algorithm, Position } from '../types';

export function createEmptyGrid(rows: number, cols: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        r,
        c,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
      });
    }
    grid.push(row);
  }
  return grid;
}

function removeWallsBetween(a: Cell, b: Cell, grid: Cell[][]) {
  const dr = b.r - a.r;
  const dc = b.c - a.c;

  if (dr === -1) {
    grid[a.r][a.c].walls.top = false;
    grid[b.r][b.c].walls.bottom = false;
  } else if (dr === 1) {
    grid[a.r][a.c].walls.bottom = false;
    grid[b.r][b.c].walls.top = false;
  } else if (dc === -1) {
    grid[a.r][a.c].walls.left = false;
    grid[b.r][b.c].walls.right = false;
  } else if (dc === 1) {
    grid[a.r][a.c].walls.right = false;
    grid[b.r][b.c].walls.left = false;
  }
}

// 1. Recursive Backtracker
function generateBacktracker(grid: Cell[][], rows: number, cols: number) {
  const stack: Cell[] = [];
  const start = grid[0][0];
  start.visited = true;
  stack.push(start);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors: Cell[] = [];

    const directions = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 },
    ];

    for (const d of directions) {
      const nr = current.r + d.dr;
      const nc = current.c + d.dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].visited) {
        neighbors.push(grid[nr][nc]);
      }
    }

    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      removeWallsBetween(current, next, grid);
      next.visited = true;
      stack.push(next);
    } else {
      stack.pop();
    }
  }
}

// 2. Randomized Prim's Algorithm
function generatePrims(grid: Cell[][], rows: number, cols: number) {
  const frontier: { cell: Cell; from: Cell }[] = [];
  const start = grid[0][0];
  start.visited = true;

  const addFrontiers = (c: Cell) => {
    const directions = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 },
    ];
    for (const d of directions) {
      const nr = c.r + d.dr;
      const nc = c.c + d.dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].visited) {
        frontier.push({ cell: grid[nr][nc], from: c });
      }
    }
  };

  addFrontiers(start);

  while (frontier.length > 0) {
    const randomIndex = Math.floor(Math.random() * frontier.length);
    const { cell, from } = frontier.splice(randomIndex, 1)[0];

    if (!cell.visited) {
      cell.visited = true;
      removeWallsBetween(from, cell, grid);
      addFrontiers(cell);
    }
  }
}

// 3. Randomized Kruskal's Algorithm
function generateKruskals(grid: Cell[][], rows: number, cols: number) {
  class DisjointSet {
    parent: number[];
    constructor(size: number) {
      this.parent = Array.from({ length: size }, (_, i) => i);
    }
    find(i: number): number {
      if (this.parent[i] === i) return i;
      this.parent[i] = this.find(this.parent[i]);
      return this.parent[i];
    }
    union(i: number, j: number): boolean {
      const rootI = this.find(i);
      const rootJ = this.find(j);
      if (rootI !== rootJ) {
        this.parent[rootI] = rootJ;
        return true;
      }
      return false;
    }
  }

  const ds = new DisjointSet(rows * cols);
  const getIndex = (r: number, c: number) => r * cols + c;

  interface Edge {
    c1: Cell;
    c2: Cell;
  }

  const edges: Edge[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r + 1 < rows) edges.push({ c1: grid[r][c], c2: grid[r + 1][c] });
      if (c + 1 < cols) edges.push({ c1: grid[r][c], c2: grid[r][c + 1] });
    }
  }

  // Shuffle edges
  for (let i = edges.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [edges[i], edges[j]] = [edges[j], edges[i]];
  }

  for (const edge of edges) {
    const idx1 = getIndex(edge.c1.r, edge.c1.c);
    const idx2 = getIndex(edge.c2.r, edge.c2.c);

    if (ds.union(idx1, idx2)) {
      removeWallsBetween(edge.c1, edge.c2, grid);
      edge.c1.visited = true;
      edge.c2.visited = true;
    }
  }
}

// 4. Cave / Organic Dungeon (Braided / Extra openings)
function generateCaveMaze(grid: Cell[][], rows: number, cols: number) {
  generateBacktracker(grid, rows, cols);

  // Randomly remove 15-20% of inner walls to create loops & braided open areas
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (Math.random() < 0.18) {
        const dirs = ['top', 'right', 'bottom', 'left'] as const;
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        let nr = r;
        let nc = c;
        if (dir === 'top') nr--;
        if (dir === 'bottom') nr++;
        if (dir === 'left') nc--;
        if (dir === 'right') nc++;

        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          removeWallsBetween(grid[r][c], grid[nr][nc], grid);
        }
      }
    }
  }
}

export function generateMaze(
  rows: number,
  cols: number,
  algorithm: Algorithm = 'backtracker',
  gemCount: number = 0
): { grid: Cell[][]; gems: Position[] } {
  const grid = createEmptyGrid(rows, cols);

  switch (algorithm) {
    case 'prims':
      generatePrims(grid, rows, cols);
      break;
    case 'kruskals':
      generateKruskals(grid, rows, cols);
      break;
    case 'cave':
      generateCaveMaze(grid, rows, cols);
      break;
    case 'backtracker':
    default:
      generateBacktracker(grid, rows, cols);
      break;
  }

  // Find dead ends or random open cells for gems
  const deadEnds: Position[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 && c === 0) || (r === rows - 1 && c === cols - 1)) continue;
      
      const cell = grid[r][c];
      const wallCount =
        (cell.walls.top ? 1 : 0) +
        (cell.walls.right ? 1 : 0) +
        (cell.walls.bottom ? 1 : 0) +
        (cell.walls.left ? 1 : 0);

      if (wallCount >= 3) {
        deadEnds.push({ r, c });
      }
    }
  }

  // Shuffle dead ends
  for (let i = deadEnds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deadEnds[i], deadEnds[j]] = [deadEnds[j], deadEnds[i]];
  }

  const gems: Position[] = [];
  const targetGems = Math.min(gemCount, deadEnds.length > 0 ? deadEnds.length : Math.floor((rows * cols) / 8));

  for (let i = 0; i < targetGems; i++) {
    if (i < deadEnds.length) {
      const pos = deadEnds[i];
      grid[pos.r][pos.c].isGem = true;
      gems.push(pos);
    } else {
      // Pick random cell
      const randomR = Math.floor(Math.random() * rows);
      const randomC = Math.floor(Math.random() * cols);
      if (
        !(randomR === 0 && randomC === 0) &&
        !(randomR === rows - 1 && randomC === cols - 1) &&
        !grid[randomR][randomC].isGem
      ) {
        grid[randomR][randomC].isGem = true;
        gems.push({ r: randomR, c: randomC });
      }
    }
  }

  return { grid, gems };
}
