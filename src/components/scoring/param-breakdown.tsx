'use client';

import { TerminalCard } from '@/components/ui/terminal-card';
import type { ParamScore } from '@/scoring/types';
import { cn } from '@/lib/utils';

interface ParamBreakdownProps {
    params: ParamScore[];
}

const LEVEL_COLORS = {
    perfect: 'text-score-perfect',
    good: 'text-score-good',
    ok: 'text-score-ok',
    bad: 'text-score-bad',
    miss: 'text-score-miss',
};

const LEVEL_BAR_COLORS = {
    perfect: 'bg-score-perfect',
    good: 'bg-score-good',
    ok: 'bg-score-ok',
    bad: 'bg-score-bad',
    miss: 'bg-score-miss',
};

export function ParamBreakdown({ params }: ParamBreakdownProps) {
    return (
        <TerminalCard title="Parameter Breakdown">
            <div className="flex flex-col gap-2">
                {params.map((p) => (
                    <div key={p.path} className="flex flex-col gap-0.5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-text-secondary">
                                {p.label}
                            </span>
                            <span
                                className={cn(
                                    LEVEL_COLORS[p.level],
                                    'font-bold'
                                )}
                            >
                                {Math.round(p.accuracy * 100)}%
                            </span>
                        </div>
                        {/* Accuracy bar */}
                        <div className="h-1 bg-bg-elevated rounded-full overflow-hidden">
                            <div
                                className={cn(
                                    'h-full rounded-full transition-all',
                                    LEVEL_BAR_COLORS[p.level]
                                )}
                                style={{ width: `${p.accuracy * 100}%` }}
                            />
                        </div>
                        <span className="text-[10px] text-text-dim">
                            {p.hint}
                        </span>
                    </div>
                ))}
            </div>
        </TerminalCard>
    );
}
