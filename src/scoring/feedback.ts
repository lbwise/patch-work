import type { ParamDescriptor } from '@/engine/types';
import type { FeedbackLevel } from './types';

/** Map accuracy 0–1 to a feedback level */
export function getFeedbackLevel(accuracy: number): FeedbackLevel {
    if (accuracy >= 0.95) return 'perfect';
    if (accuracy >= 0.8) return 'good';
    if (accuracy >= 0.6) return 'ok';
    if (accuracy >= 0.3) return 'bad';
    return 'miss';
}

/** Generate a human-readable directional hint */
export function generateHint(
    descriptor: ParamDescriptor,
    targetValue: number,
    userValue: number,
    accuracy: number
): string {
    if (accuracy >= 0.95) return 'Nailed it!';

    if (descriptor.scale === 'discrete') {
        return `Wrong ${descriptor.label.toLowerCase()}`;
    }

    const direction = userValue < targetValue ? 'too low' : 'too high';
    const distance =
        accuracy >= 0.8 ? 'slightly' : accuracy >= 0.5 ? '' : 'way';

    return `${descriptor.label} ${distance} ${direction}`
        .replace(/\s+/g, ' ')
        .trim();
}
