'use client';

import { GlowText } from '@/components/ui/glow-text';
import { TerminalCard } from '@/components/ui/terminal-card';
import type { RoundScore } from '@/scoring/types';

interface ScoreDisplayProps {
    score: RoundScore;
}

function gradeColor(grade: string): 'green' | 'cyan' | 'magenta' | 'orange' {
    switch (grade) {
        case 'S':
        case 'A':
            return 'green';
        case 'B':
            return 'cyan';
        case 'C':
            return 'orange';
        default:
            return 'magenta';
    }
}

export function ScoreDisplay({ score }: ScoreDisplayProps) {
    return (
        <TerminalCard title="Score">
            <div className="flex items-center gap-6">
                <div className="flex flex-col items-center">
                    <GlowText
                        color={gradeColor(score.grade)}
                        className="text-4xl font-bold"
                        pulse
                    >
                        {score.grade}
                    </GlowText>
                    <span className="text-xs text-text-dim mt-1">Grade</span>
                </div>

                <div className="flex flex-col gap-1 text-sm">
                    <div className="flex justify-between gap-4">
                        <span className="text-text-secondary">Score:</span>
                        <span className="text-text-primary font-bold">
                            {score.finalScore}/100
                        </span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="text-text-secondary">Accuracy:</span>
                        <span className="text-text-primary">
                            {Math.round(score.accuracy * 100)}%
                        </span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="text-text-secondary">Time:</span>
                        <span className="text-text-primary">
                            {score.timeTaken.toFixed(1)}s
                        </span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="text-text-secondary">Time bonus:</span>
                        <span className="text-text-primary">
                            {score.timeMultiplier.toFixed(2)}x
                        </span>
                    </div>
                </div>
            </div>
        </TerminalCard>
    );
}
