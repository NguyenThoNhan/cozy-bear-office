const GRID_MIN_X = -8.5;
const GRID_MAX_X = 8.5;
const GRID_MIN_Z = -7.5;
const GRID_MAX_Z = 7.5;
const CELL_SIZE = 0.5;
const GRID_COLS = Math.round((GRID_MAX_X - GRID_MIN_X) / CELL_SIZE) + 1;
const GRID_ROWS = Math.round((GRID_MAX_Z - GRID_MIN_Z) / CELL_SIZE) + 1;

interface RectObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Vùng vật cản khớp bố cục văn phòng 18x16
const OBSTACLES: RectObstacle[] = [
  { minX: -7.0, maxX: -3.8, minZ: -5.0, maxZ: -3.6 }, // Bàn Boss
  { minX: -1.2, maxX: 1.6, minZ: 1.0, maxZ: 2.4 },    // Bàn SEO
  { minX: -5.8, maxX: -3.0, minZ: 4.0, maxZ: 5.4 },   // Bàn Content
  { minX: 3.8, maxX: 6.6, minZ: 1.8, maxZ: 3.2 },     // Bàn IT
  { minX: -1.2, maxX: 1.2, minZ: -5.5, maxZ: -3.3 },  // Bàn họp trung tâm
  { minX: 4.7, maxX: 6.3, minZ: -3.9, maxZ: -2.5 },   // Bàn trà Lounge
  { minX: 3.9, maxX: 7.2, minZ: -6.4, maxZ: -5.55 },  // Tựa lưng Sofa
  { minX: -8.8, maxX: -7.5, minZ: -5.9, maxZ: -3.1 }, // Kệ sách
  { minX: -8.8, maxX: -7.3, minZ: -0.1, maxZ: 3.1 },  // Quầy cà phê
];

function worldToGrid(x: number, z: number): [number, number] {
  const gx = Math.max(
    0,
    Math.min(GRID_COLS - 1, Math.round((x - GRID_MIN_X) / CELL_SIZE))
  );
  const gz = Math.max(
    0,
    Math.min(GRID_ROWS - 1, Math.round((z - GRID_MIN_Z) / CELL_SIZE))
  );
  return [gx, gz];
}

function gridToWorld(gx: number, gz: number): [number, number] {
  return [GRID_MIN_X + gx * CELL_SIZE, GRID_MIN_Z + gz * CELL_SIZE];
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
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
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
      if (nx < 0 || nx >= GRID_COLS || nz < 0 || nz >= GRID_ROWS) continue;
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