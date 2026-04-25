import { create } from "zustand";

export type GamePhase = "menu" | "playing" | "won" | "lost" | "paused";

export type Difficulty = "easy" | "normal" | "hard";

export interface FloatingScore {
  id: number;
  x: number;
  y: number;
  value: number;
}

interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  score: number;
  highScore: number;
  coinsCollected: number;
  totalCoins: number;
  timeElapsed: number;
  muted: boolean;
  floatingScores: FloatingScore[];

  start: (difficulty: Difficulty) => void;
  pause: () => void;
  resume: () => void;
  win: () => void;
  lose: () => void;
  reset: () => void;
  goToMenu: () => void;

  collectCoin: (worldX: number, worldY: number, value: number) => void;
  setTotalCoins: (n: number) => void;
  tick: (delta: number) => void;
  toggleMute: () => void;
  removeFloatingScore: (id: number) => void;
}

const HIGH_SCORE_KEY = "ctc_high_score_v1";

const loadHighScore = (): number => {
  if (typeof window === "undefined") return 0;
  const v = window.localStorage.getItem(HIGH_SCORE_KEY);
  return v ? parseInt(v, 10) || 0 : 0;
};

const saveHighScore = (n: number) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(HIGH_SCORE_KEY, String(n));
};

let floatingId = 0;

export const useGameStore = create<GameState>((set, get) => ({
  phase: "menu",
  difficulty: "normal",
  score: 0,
  highScore: loadHighScore(),
  coinsCollected: 0,
  totalCoins: 0,
  timeElapsed: 0,
  muted: false,
  floatingScores: [],

  start: (difficulty) =>
    set({
      phase: "playing",
      difficulty,
      score: 0,
      coinsCollected: 0,
      timeElapsed: 0,
      floatingScores: [],
    }),

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },

  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },

  win: () => {
    const { score, highScore } = get();
    const newHigh = Math.max(score, highScore);
    if (newHigh !== highScore) saveHighScore(newHigh);
    set({ phase: "won", highScore: newHigh });
  },

  lose: () => {
    const { score, highScore } = get();
    const newHigh = Math.max(score, highScore);
    if (newHigh !== highScore) saveHighScore(newHigh);
    set({ phase: "lost", highScore: newHigh });
  },

  reset: () =>
    set({
      score: 0,
      coinsCollected: 0,
      timeElapsed: 0,
      floatingScores: [],
    }),

  goToMenu: () => set({ phase: "menu" }),

  collectCoin: (x, y, value) =>
    set((s) => ({
      score: s.score + value,
      coinsCollected: s.coinsCollected + 1,
      floatingScores: [
        ...s.floatingScores,
        { id: ++floatingId, x, y, value },
      ],
    })),

  setTotalCoins: (n) => set({ totalCoins: n }),

  tick: (delta) =>
    set((s) =>
      s.phase === "playing" ? { timeElapsed: s.timeElapsed + delta } : s,
    ),

  toggleMute: () => set((s) => ({ muted: !s.muted })),

  removeFloatingScore: (id) =>
    set((s) => ({
      floatingScores: s.floatingScores.filter((f) => f.id !== id),
    })),
}));
