'use client';

import { cn } from '@/lib/utils';
import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'sm' | 'md';
}

const VARIANTS = {
    primary:
        'border-neon-green/40 text-neon-green bg-neon-green/5 hover:bg-neon-green/10',
    secondary:
        'border-neon-cyan/40 text-neon-cyan bg-neon-cyan/5 hover:bg-neon-cyan/10',
    ghost: 'border-border text-text-secondary hover:text-text-primary hover:border-border-bright',
};

const SIZES = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-2 text-sm',
};

export function Button({
    variant = 'primary',
    size = 'md',
    className,
    disabled,
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            className={cn(
                'border font-mono font-bold uppercase tracking-wider transition-all duration-150',
                'disabled:opacity-40 disabled:cursor-not-allowed',
                VARIANTS[variant],
                SIZES[size],
                className
            )}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
}
