'use client';

import { useState, useCallback } from 'react';
import type { Patch } from '@/engine/types';
import { createDefaultPatch, setParamValue } from '@/engine/patch';

export function usePatch(initialPatch?: Patch) {
    const [patch, setPatch] = useState<Patch>(
        () => initialPatch ?? createDefaultPatch()
    );

    const updateParam = useCallback((path: string, value: number) => {
        setPatch((prev) => setParamValue(prev, path, value));
    }, []);

    const updateEffectsOrder = useCallback((order: string[]) => {
        setPatch((prev) => ({ ...prev, effectsOrder: order }));
    }, []);

    const resetPatch = useCallback((newPatch?: Patch) => {
        setPatch(newPatch ?? createDefaultPatch());
    }, []);

    return { patch, updateParam, updateEffectsOrder, resetPatch, setPatch };
}
