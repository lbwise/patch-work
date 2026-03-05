import { cn } from '@/lib/utils';

interface LedProps {
    color?: 'green' | 'red' | 'cyan' | 'yellow';
    active?: boolean;
    className?: string;
}

const COLOR_MAP = {
    green: 'bg-neon-green shadow-[0_0_6px_rgba(57,255,20,0.6)]',
    red: 'bg-neon-red shadow-[0_0_6px_rgba(255,51,51,0.6)]',
    cyan: 'bg-neon-cyan shadow-[0_0_6px_rgba(0,255,255,0.6)]',
    yellow: 'bg-neon-yellow shadow-[0_0_6px_rgba(255,255,0,0.6)]',
};

export function Led({ color = 'green', active = true, className }: LedProps) {
    return (
        <span
            className={cn(
                'inline-block w-2 h-2 rounded-full',
                active ? COLOR_MAP[color] : 'bg-text-dim',
                className
            )}
        />
    );
}
