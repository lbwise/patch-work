'use client';

import { useState, useMemo, useCallback } from 'react';
import type { ParamDescriptor, DifficultyTier } from '@/engine/types';
import { getParamsForDifficulty } from '@/engine/constants';

const DIFFICULTY_LABELS: Record<DifficultyTier, string> = {
    1: 'Easy',
    2: 'Medium',
    3: 'Hard',
};

export function useDifficulty() {
    const [difficulty, setDifficultyRaw] = useState<DifficultyTier>(1);

    const activeParams: ParamDescriptor[] = useMemo(
        () => getParamsForDifficulty(difficulty),
        [difficulty]
    );

    const activeParamPaths: Set<string> = useMemo(
        () => new Set(activeParams.map((p) => p.path)),
        [activeParams]
    );

    const setDifficulty = useCallback((d: DifficultyTier) => {
        setDifficultyRaw(d);
    }, []);

    const label = DIFFICULTY_LABELS[difficulty];

    return { difficulty, setDifficulty, activeParams, activeParamPaths, label };
}
