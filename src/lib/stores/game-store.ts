import { create } from 'zustand';
import type { DifficultyTier } from '@/engine/types';
import type { RoundScore } from '@/scoring/types';

interface GameState {
    difficulty: DifficultyTier;
    roundCount: number;
    history: RoundScore[];
    setDifficulty: (d: DifficultyTier) => void;
    addRound: (score: RoundScore) => void;
    reset: () => void;
}

export const useGameStore = create<GameState>((set) => ({
    difficulty: 1,
    roundCount: 0,
    history: [],
    setDifficulty: (difficulty) => set({ difficulty }),
    addRound: (score) =>
        set((state) => ({
            roundCount: state.roundCount + 1,
            history: [...state.history, score],
        })),
    reset: () => set({ roundCount: 0, history: [] }),
}));
