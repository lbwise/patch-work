import { cn, formatValue } from '@/lib/utils';
import type { FeedbackLevel } from '@/scoring/types';

interface ParamLabelProps {
    value: number;
    unit: string;
    feedbackLevel?: FeedbackLevel;
}

const FEEDBACK_COLORS: Record<FeedbackLevel, string> = {
    perfect: 'text-score-perfect',
    good: 'text-score-good',
    ok: 'text-score-ok',
    bad: 'text-score-bad',
    miss: 'text-score-miss',
};

export function ParamLabel({ value, unit, feedbackLevel }: ParamLabelProps) {
    return (
        <span
            className={cn(
                'text-xs font-mono tabular-nums',
                feedbackLevel
                    ? FEEDBACK_COLORS[feedbackLevel]
                    : 'text-text-primary'
            )}
        >
            {formatValue(value, unit)}
            {unit && <span className="text-text-dim ml-0.5">{unit}</span>}
        </span>
    );
}
