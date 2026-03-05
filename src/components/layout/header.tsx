'use client';

import { GlowText } from '@/components/ui/glow-text';
import type { DifficultyTier } from '@/engine/types';
import { cn } from '@/lib/utils';
import { LoginButton } from '@/components/auth/login-button';

interface HeaderProps {
    difficulty: DifficultyTier;
    onDifficultyChange: (d: DifficultyTier) => void;
    roundNumber: number;
}

const TIERS: { value: DifficultyTier; label: string }[] = [
    { value: 1, label: 'Easy' },
    { value: 2, label: 'Medium' },
    { value: 3, label: 'Hard' },
];

export function Header({
    difficulty,
    onDifficultyChange,
    roundNumber,
}: HeaderProps) {
    return (
        <div className="flex items-baseline justify-between">
            <div className="flex items-center gap-2">
                <div className="flex items-center justify-center">
                    <img src="/favicon.gif" alt="" className="h-7 w-7" />
                </div>
                <GlowText
                    color="cyan"
                    className="text-lg font-bold tracking-tight"
                >
                    PatchWork
                </GlowText>
                <span className="text-xs text-text-dim">Beta</span>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                    <span className="text-[10px] text-text-dim uppercase tracking-wider mr-2">
                        Difficulty
                    </span>
                    {TIERS.map(({ value, label }) => (
                        <button
                            key={value}
                            onClick={() => onDifficultyChange(value)}
                            className={cn(
                                'px-2 py-0.5 text-xs font-mono border transition-all',
                                value === difficulty
                                    ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                                    : 'border-border text-text-dim hover:text-text-secondary'
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <LoginButton />
            </div>
        </div>
    );
}
