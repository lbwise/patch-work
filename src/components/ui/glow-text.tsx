import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface GlowTextProps {
    color?: 'green' | 'cyan' | 'magenta' | 'orange';
    children: ReactNode;
    className?: string;
    pulse?: boolean;
}

const STYLE_MAP = {
    green: 'text-neon-green',
    cyan: 'text-neon-cyan',
    magenta: 'text-neon-magenta',
    orange: 'text-neon-orange',
};

const SHADOW_MAP = {
    green: 'var(--shadow-neon-green)',
    cyan: 'var(--shadow-neon-cyan)',
    magenta: 'var(--shadow-neon-magenta)',
    orange: '0 0 8px rgba(255,102,0,0.4), 0 0 20px rgba(255,102,0,0.15)',
};

export function GlowText({
    color = 'cyan',
    children,
    className,
    pulse = false,
}: GlowTextProps) {
    return (
        <span
            className={cn(STYLE_MAP[color], pulse && 'glow-pulse', className)}
            style={{ textShadow: SHADOW_MAP[color] }}
        >
            {children}
        </span>
    );
}
