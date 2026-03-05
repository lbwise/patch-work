import type { ParamDescriptor, Patch } from '@/engine/types';
import { getParamValue } from '@/engine/patch';
import { compareParam } from './comparator';
import { getFeedbackLevel, generateHint } from './feedback';
import type { RoundScore, ParamScore } from './types';

/**
 * Calculate time bonus multiplier.
 * Under 30s → up to 1.2x
 * Over 120s → 1.0x (no bonus)
 */
function calcTimeMultiplier(seconds: number): number {
    if (seconds <= 30) return 1.2;
    if (seconds >= 120) return 1.0;
    // Linear interpolation 30s→1.2 to 120s→1.0
    return 1.2 - 0.2 * ((seconds - 30) / 90);
}

function calcGrade(score: number): string {
    if (score >= 95) return 'S';
    if (score >= 85) return 'A';
    if (score >= 70) return 'B';
    if (score >= 55) return 'C';
    if (score >= 40) return 'D';
    return 'F';
}

/**
 * Score a round: compare target vs user patch across active params.
 */
export function scoreRound(
    targetPatch: Patch,
    userPatch: Patch,
    activeParams: ParamDescriptor[],
    timeTakenSeconds: number
): RoundScore {
    const totalWeight = activeParams.reduce((sum, p) => sum + p.weight, 0);

    const paramScores: ParamScore[] = activeParams.map((desc) => {
        const targetValue = getParamValue(targetPatch, desc.path);
        const userValue = getParamValue(userPatch, desc.path);
        const accuracy = compareParam(desc, targetValue, userValue);
        const level = getFeedbackLevel(accuracy);
        const hint = generateHint(desc, targetValue, userValue, accuracy);

        return {
            path: desc.path,
            label: desc.label,
            accuracy,
            level,
            hint,
            targetValue,
            userValue,
        };
    });

    // Weighted average accuracy
    const weightedAccuracy =
        totalWeight > 0
            ? paramScores.reduce((sum, ps) => {
                  const desc = activeParams.find((d) => d.path === ps.path)!;
                  return sum + ps.accuracy * (desc.weight / totalWeight);
              }, 0)
            : 0;

    const timeMultiplier = calcTimeMultiplier(timeTakenSeconds);
    const finalScore = Math.round(
        Math.min(100, weightedAccuracy * 100 * timeMultiplier)
    );

    return {
        accuracy: weightedAccuracy,
        timeMultiplier,
        finalScore,
        grade: calcGrade(finalScore),
        params: paramScores,
        timeTaken: timeTakenSeconds,
    };
}
