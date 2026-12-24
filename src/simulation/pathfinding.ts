const GRID_MIN = -5.5;
const GRID_MAX = 5.5;
const CELL_SIZE = 0.5;
const GRID_SIZE = Math.round((GRID_MAX - GRID_MIN) / CELL_SIZE) + 1;

interface RectObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Vùng vật cản (4 mặt bàn + quầy cà phê + sofa)
const OBSTACLES: RectObstacle[] = [
  { minX: -4.1, maxX: -1.5, minZ: -3.6, maxZ: -2.1 }, // Bàn Boss
  { minX: 0.9, maxX: 3.5, minZ: -3.6, maxZ: -2.1 },   // Bàn SEO
  { minX: -4.1, maxX: -1.5, minZ: 1.0, maxZ: 2.5 },   // Bàn Content
  { minX: 0.9, maxX: 3.5, minZ: 1.0, maxZ: 2.5 },     // Bàn IT
  { minX: -5.6, maxX: -3.5, minZ: 3.9, maxZ: 5.2 },   // Quầy cà phê
  { minX: 3.2, maxX: 5.4, minZ: 3.2, maxZ: 5.2 },     // Sofa
];

function worldToGrid(x: number, z: number): [number, number] {
  const gx = Math.max(0, Math.min(GRID_SIZE - 1, Math.round((x - GRID_MIN) / CELL_SIZE)));
  const gz = Math.max(0, Math.min(GRID_SIZE - 1, Math.round((z - GRID_MIN) / CELL_SIZE)));
  return [gx, gz];
}

function gridToWorld(gx: number, gz: number): [number, number] {
  return [GRID_MIN + gx * CELL_SIZE, GRID_MIN + gz * CELL_SIZE];
}

function isBlocked(gx: number, gz: number): boolean {
  const [x, z] = gridToWorld(gx, gz);
  return OBSTACLES.some(
    (o) => x >= o.minX && x <= o.maxX && z >= o.minZ && z <= o.maxZ
  );
}

export function findPath(
  start: [number, number],
  goal: [number, number]
): [number, number][] {
  const [sx, sz] = worldToGrid(start[0], start[1]);
  const [gx, gz] = worldToGrid(goal[0], goal[1]);

  if (sx === gx && sz === gz) return [goal];

  const key = (x: number, z: number) => `${x},${z}`;
  const openSet = new Set<string>([key(sx, sz)]);
  const cameFrom = new Map<string, [number, number]>();
  const gScore = new Map<string, number>([[key(sx, sz), 0]]);
  const fScore = new Map<string, number>([
    [key(sx, sz), Math.hypot(gx - sx, gz - sz)],
  ]);

  const dirs = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
    [1, 1], [1, -1], [-1, 1], [-1, -1],
  ];

  while (openSet.size > 0) {
    let currentKey = '';
    let lowestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentKey = k;
      }
    }

    const [cx, cz] = currentKey.split(',').map(Number);
    if (cx === gx && cz === gz) {
      const path: [number, number][] = [goal];
      let curr = currentKey;
      while (cameFrom.has(curr)) {
        const prev = cameFrom.get(curr)!;
        path.unshift(gridToWorld(prev[0], prev[1]));
        curr = key(prev[0], prev[1]);
      }
      return path.slice(1);
    }

    openSet.delete(currentKey);

    for (const [dx, dz] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (nx < 0 || nx >= GRID_SIZE || nz < 0 || nz >= GRID_SIZE) continue;
      if (!(nx === gx && nz === gz) && isBlocked(nx, nz)) continue;

      const stepCost = dx !== 0 && dz !== 0 ? 1.414 : 1;
      const tentativeG = (gScore.get(currentKey) ?? Infinity) + stepCost;
      const nKey = key(nx, nz);

      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, [cx, cz]);
        gScore.set(nKey, tentativeG);
        fScore.set(nKey, tentativeG + Math.hypot(gx - nx, gz - nz));
        openSet.add(nKey);
      }
    }
  }

  return [goal];
}