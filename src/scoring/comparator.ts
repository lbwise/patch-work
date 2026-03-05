import type { ParamDescriptor } from '@/engine/types';

/**
 * Compare a single param value (user vs target) and return 0–1 accuracy.
 * Handles linear, logarithmic, and discrete scales.
 */
export function compareParam(
    descriptor: ParamDescriptor,
    targetValue: number,
    userValue: number
): number {
    if (descriptor.scale === 'discrete') {
        // Exact match or nothing
        return Math.round(targetValue) === Math.round(userValue) ? 1.0 : 0.0;
    }

    if (descriptor.scale === 'logarithmic') {
        // Compare in log space for perceptually uniform distance
        const logTarget = Math.log(Math.max(targetValue, descriptor.min));
        const logUser = Math.log(Math.max(userValue, descriptor.min));
        const logRange = Math.log(descriptor.max) - Math.log(descriptor.min);
        const distance = Math.abs(logTarget - logUser) / logRange;
        return Math.max(0, 1 - Math.pow(distance, 0.6));
    }

    // Linear
    const range = descriptor.max - descriptor.min;
    if (range === 0) return 1.0;
    const distance = Math.abs(targetValue - userValue) / range;
    return Math.max(0, 1 - Math.pow(distance, 0.6));
}
