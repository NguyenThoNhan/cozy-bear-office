const GRID_MIN_X = -12.5;
const GRID_MAX_X = 12.5;
const GRID_MIN_Z = -10.5;
const GRID_MAX_Z = 10.5;
const CELL_SIZE = 0.5;
const GRID_COLS = Math.round((GRID_MAX_X - GRID_MIN_X) / CELL_SIZE) + 1;
const GRID_ROWS = Math.round((GRID_MAX_Z - GRID_MIN_Z) / CELL_SIZE) + 1;

interface RectObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Vùng vật cản khớp bố cục văn phòng mở rộng 26x22
const OBSTACLES: RectObstacle[] = [
  { minX: -9.8, maxX: -6.6, minZ: -6.9, maxZ: -5.4 }, // Bàn Boss
  { minX: -1.4, maxX: 1.4, minZ: 1.3, maxZ: 2.8 },    // Bàn SEO
  { minX: -6.6, maxX: -3.8, minZ: 4.5, maxZ: 6.0 },   // Bàn Content
  { minX: 4.2, maxX: 7.0, minZ: 1.7, maxZ: 3.2 },     // Bàn IT
  { minX: -1.3, maxX: 1.3, minZ: -7.5, maxZ: -4.9 },  // Bàn họp trung tâm
  { minX: 7.3, maxX: 9.1, minZ: -6.3, maxZ: -4.7 },   // Bàn trà Lounge
  { minX: 6.5, maxX: 9.9, minZ: -9.3, maxZ: -8.3 },   // Tựa lưng Sofa
  { minX: -12.9, maxX: -11.4, minZ: -7.1, maxZ: -3.3 }, // Kệ sách
  { minX: -12.7, maxX: -10.9, minZ: -0.6, maxZ: 3.4 },  // Quầy cà phê
  { minX: -9.7, maxX: -8.3, minZ: 4.3, maxZ: 5.7 },   // Bàn Bistro café
  { minX: 10.5, maxX: 12.1, minZ: -1.3, maxZ: 3.2 },  // Khu máy in & Server Rack
  { minX: 8.4, maxX: 10.8, minZ: 7.1, maxZ: 8.2 },    // Ghế gỗ góc vườn
  { minX: 10.3, maxX: 11.7, minZ: 5.1, maxZ: 6.5 },   // Cây hoa anh đào góc vườn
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
