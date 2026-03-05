import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface TerminalCardProps {
    title?: string;
    children: ReactNode;
    className?: string;
}

export function TerminalCard({
    title,
    children,
    className,
}: TerminalCardProps) {
    return (
        <div
            className={cn(
                'border border-border bg-bg-card rounded-sm',
                className
            )}
        >
            {title && (
                <div className="border-b border-border px-3 py-1.5 text-xs text-text-secondary uppercase tracking-widest">
                    {title}
                </div>
            )}
            <div className="p-3">{children}</div>
        </div>
    );
}
