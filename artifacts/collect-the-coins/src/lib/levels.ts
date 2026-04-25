import type { Difficulty } from "./store";

export interface LevelConfig {
  arenaSize: number;
  coinCount: number;
  enemyCount: number;
  enemySpeed: number;
  playerSpeed: number;
  coinValue: number;
}

export const LEVELS: Record<Difficulty, LevelConfig> = {
  easy: {
    arenaSize: 20,
    coinCount: 8,
    enemyCount: 2,
    enemySpeed: 2.2,
    playerSpeed: 7,
    coinValue: 10,
  },
  normal: {
    arenaSize: 22,
    coinCount: 12,
    enemyCount: 4,
    enemySpeed: 3.0,
    playerSpeed: 7.5,
    coinValue: 15,
  },
  hard: {
    arenaSize: 24,
    coinCount: 16,
    enemyCount: 6,
    enemySpeed: 3.8,
    playerSpeed: 8,
    coinValue: 25,
  },
};

export interface PlacedItem {
  id: number;
  x: number;
  z: number;
}

export interface PlacedEnemy extends PlacedItem {
  vx: number;
  vz: number;
}

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

export const generateCoins = (
  count: number,
  arenaSize: number,
): PlacedItem[] => {
  const half = arenaSize / 2 - 1.5;
  const items: PlacedItem[] = [];
  let id = 0;
  while (items.length < count) {
    const x = rand(-half, half);
    const z = rand(-half, half);
    if (Math.hypot(x, z) < 2) continue;
    let tooClose = false;
    for (const it of items) {
      if (Math.hypot(it.x - x, it.z - z) < 1.6) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) items.push({ id: ++id, x, z });
  }
  return items;
};

export const generateEnemies = (
  count: number,
  arenaSize: number,
  speed: number,
): PlacedEnemy[] => {
  const half = arenaSize / 2 - 2;
  const enemies: PlacedEnemy[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rand(0, 0.5);
    const x = Math.cos(angle) * (half - 2);
    const z = Math.sin(angle) * (half - 2);
    const dirAngle = rand(0, Math.PI * 2);
    enemies.push({
      id: i + 1,
      x,
      z,
      vx: Math.cos(dirAngle) * speed,
      vz: Math.sin(dirAngle) * speed,
    });
  }
  return enemies;
};
