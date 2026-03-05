import type { Patch, ParamDescriptor } from './types';
import { getParamsForDifficulty } from './constants';
import { createDefaultPatch } from './patch';

/** Generate a random value for a parameter within its range */
function randomizeParam(desc: ParamDescriptor): number {
    if (desc.scale === 'discrete') {
        // Random integer in [min, max]
        return Math.floor(Math.random() * (desc.max - desc.min + 1)) + desc.min;
    }

    if (desc.scale === 'logarithmic') {
        // Uniform in log space
        const logMin = Math.log(desc.min);
        const logMax = Math.log(desc.max);
        const logVal = logMin + Math.random() * (logMax - logMin);
        return Math.exp(logVal);
    }

    // Linear
    return desc.min + Math.random() * (desc.max - desc.min);
}

/**
 * Generate a random patch for a given difficulty tier.
 * Only params at or below the tier are randomized;
 * the rest stay at default.
 */
export function generateRandomPatch(difficulty: number): Patch {
    const patch = createDefaultPatch();
    const params = getParamsForDifficulty(difficulty);

    for (const desc of params) {
        const value = randomizeParam(desc);
        // Mutate in place (patch is freshly created)
        const [group, key] = desc.path.split('.') as [keyof Patch, string];
        (patch[group] as Record<string, number>)[key] = value;
    }

    return patch;
}
