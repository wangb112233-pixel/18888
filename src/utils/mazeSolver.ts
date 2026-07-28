import { Cell, Position } from '../types';

export function getValidNeighbors(cell: Cell, grid: Cell[][]): Cell[] {
  const neighbors: Cell[] = [];
  const rows = grid.length;
  const cols = grid[0].length;
  const { r, c, walls } = cell;

  if (!walls.top && r > 0) neighbors.push(grid[r - 1][c]);
  if (!walls.right && c < cols - 1) neighbors.push(grid[r][c + 1]);
  if (!walls.bottom && r < rows - 1) neighbors.push(grid[r + 1][c]);
  if (!walls.left && c > 0) neighbors.push(grid[r][c - 1]);

  return neighbors;
}

export function solveMazeBFS(
  grid: Cell[][],
  start: Position,
  end: Position
): Position[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const queue: Position[] = [start];
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const parent: (Position | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null));

  visited[start.r][start.c] = true;

  let found = false;

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.r === end.r && current.c === end.c) {
      found = true;
      break;
    }

    const currentCell = grid[current.r][current.c];
    const neighbors = getValidNeighbors(currentCell, grid);

    for (const neighbor of neighbors) {
      if (!visited[neighbor.r][neighbor.c]) {
        visited[neighbor.r][neighbor.c] = true;
        parent[neighbor.r][neighbor.c] = current;
        queue.push({ r: neighbor.r, c: neighbor.c });
      }
    }
  }

  if (!found) return [];

  // Reconstruct path
  const path: Position[] = [];
  let curr: Position | null = end;
  while (curr !== null) {
    path.unshift(curr);
    curr = parent[curr.r][curr.c];
  }

  return path;
}

export function solveMazeAStar(
  grid: Cell[][],
  start: Position,
  end: Position
): Position[] {
  // Manhattan distance heuristic
  const heuristic = (a: Position, b: Position) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c);

  const rows = grid.length;
  const cols = grid[0].length;

  interface Node {
    pos: Position;
    g: number;
    f: number;
    parent: Node | null;
  }

  const openList: Node[] = [];
  const closedSet = new Set<string>();

  const startNode: Node = {
    pos: start,
    g: 0,
    f: heuristic(start, end),
    parent: null,
  };

  openList.push(startNode);

  while (openList.length > 0) {
    // Pick lowest f
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;

    const posKey = `${current.pos.r},${current.pos.c}`;
    if (closedSet.has(posKey)) continue;
    closedSet.add(posKey);

    if (current.pos.r === end.r && current.pos.c === end.c) {
      const path: Position[] = [];
      let temp: Node | null = current;
      while (temp) {
        path.unshift(temp.pos);
        temp = temp.parent;
      }
      return path;
    }

    const cell = grid[current.pos.r][current.pos.c];
    const neighbors = getValidNeighbors(cell, grid);

    for (const neighbor of neighbors) {
      const neighborKey = `${neighbor.r},${neighbor.c}`;
      if (closedSet.has(neighborKey)) continue;

      const g = current.g + 1;
      const f = g + heuristic(neighbor, end);

      openList.push({
        pos: { r: neighbor.r, c: neighbor.c },
        g,
        f,
        parent: current,
      });
    }
  }

  return [];
}
