'use client';

import { useState, useCallback } from 'react';
import type { RoundScore } from '@/scoring/types';

/**
 * Manages score state for display.
 */
export function useScoring() {
    const [currentScore, setCurrentScore] = useState<RoundScore | null>(null);
    const [history, setHistory] = useState<RoundScore[]>([]);

    const recordScore = useCallback((score: RoundScore) => {
        setCurrentScore(score);
        setHistory((prev) => [...prev, score]);
    }, []);

    const clearScore = useCallback(() => {
        setCurrentScore(null);
    }, []);

    const averageScore =
        history.length > 0
            ? Math.round(
                  history.reduce((sum, s) => sum + s.finalScore, 0) /
                      history.length
              )
            : 0;

    return { currentScore, history, averageScore, recordScore, clearScore };
}
