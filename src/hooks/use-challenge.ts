'use client';

import { useState, useCallback, useRef } from 'react';
import type { Patch, ParamDescriptor } from '@/engine/types';
import { generateRandomPatch } from '@/engine/patch-generator';
import { createDefaultPatch } from '@/engine/patch';
import { scoreRound } from '@/scoring/scorer';
import type { RoundScore } from '@/scoring/types';

export type ChallengePhase = 'idle' | 'listening' | 'tweaking' | 'scored';

export interface ChallengeState {
    phase: ChallengePhase;
    targetPatch: Patch;
    userPatch: Patch;
    score: RoundScore | null;
    roundNumber: number;
}

/**
 * Orchestrates a single round of the game:
 * 1. Generate target patch
 * 2. User listens → tweaks → submits
 * 3. Score and show results
 */
export function useChallenge(
    activeParams: ParamDescriptor[],
    difficulty: number
) {
    const [state, setState] = useState<ChallengeState>({
        phase: 'idle',
        targetPatch: createDefaultPatch(),
        userPatch: createDefaultPatch(),
        score: null,
        roundNumber: 0,
    });

    const startTimeRef = useRef<number>(0);

    const startNewRound = useCallback(() => {
        const targetPatch = generateRandomPatch(difficulty);
        setState((prev) => ({
            phase: 'listening',
            targetPatch,
            userPatch: createDefaultPatch(),
            score: null,
            roundNumber: prev.roundNumber + 1,
        }));
        startTimeRef.current = Date.now();
    }, [difficulty]);

    const beginTweaking = useCallback(() => {
        setState((prev) => ({ ...prev, phase: 'tweaking' }));
    }, []);

    const updateUserPatch = useCallback((patch: Patch) => {
        setState((prev) => ({ ...prev, userPatch: patch }));
    }, []);

    const submit = useCallback(() => {
        const timeTaken = (Date.now() - startTimeRef.current) / 1000;
        setState((prev) => {
            const score = scoreRound(
                prev.targetPatch,
                prev.userPatch,
                activeParams,
                timeTaken
            );
            return { ...prev, phase: 'scored', score };
        });
    }, [activeParams]);

    return {
        ...state,
        startNewRound,
        beginTweaking,
        updateUserPatch,
        submit,
    };
}
