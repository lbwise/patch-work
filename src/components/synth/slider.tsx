'use client';

import { useCallback, useRef } from 'react';
import { cn, clamp } from '@/lib/utils';

interface SliderProps {
    value: number;
    min: number;
    max: number;
    step?: number;
    logarithmic?: boolean;
    label: string;
    unit?: string;
    onChange: (value: number) => void;
    disabled?: boolean;
    className?: string;
}

function toNorm(value: number, min: number, max: number, log: boolean): number {
    if (log && min > 0) {
        const logMin = Math.log(min);
        const logMax = Math.log(max);
        return (Math.log(Math.max(value, min)) - logMin) / (logMax - logMin);
    }
    return (value - min) / (max - min);
}

function fromNorm(
    n: number,
    min: number,
    max: number,
    log: boolean,
    step: number
): number {
    let v: number;
    if (log && min > 0) {
        const logMin = Math.log(min);
        const logMax = Math.log(max);
        v = Math.exp(logMin + n * (logMax - logMin));
    } else {
        v = min + n * (max - min);
    }
    if (step > 0) v = Math.round(v / step) * step;
    return clamp(v, min, max);
}

function fmtValue(value: number, unit: string): string {
    if (unit === 'Hz')
        return value >= 1000
            ? `${(value / 1000).toFixed(1)}k`
            : `${Math.round(value)}`;
    if (unit === 's')
        return value >= 1
            ? `${value.toFixed(1)}s`
            : `${Math.round(value * 1000)}ms`;
    if (unit === 'ct') return `${value > 0 ? '+' : ''}${Math.round(value)}ct`;
    if (unit === 'Q') return value.toFixed(1);
    return value % 1 === 0 ? `${value}` : value.toFixed(2);
}

export function Slider({
    value,
    min,
    max,
    step = 0,
    logarithmic = false,
    label,
    unit = '',
    onChange,
    disabled = false,
    className,
}: SliderProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<boolean>(false);

    const norm = toNorm(value, min, max, logarithmic);

    const getNewValue = useCallback(
        (clientX: number): number => {
            const track = trackRef.current;
            if (!track) return value;
            const rect = track.getBoundingClientRect();
            const n = clamp((clientX - rect.left) / rect.width, 0, 1);
            return fromNorm(n, min, max, logarithmic, step);
        },
        [value, min, max, logarithmic, step]
    );

    const handlePointerDown = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (disabled) return;
            e.preventDefault();
            // Capture on the track element itself — not e.target — so all
            // subsequent pointermove/pointerup fire here regardless of cursor position
            trackRef.current?.setPointerCapture(e.pointerId);
            dragRef.current = true;
            onChange(getNewValue(e.clientX));
        },
        [disabled, onChange, getNewValue]
    );

    const handlePointerMove = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (!dragRef.current || disabled) return;
            onChange(getNewValue(e.clientX));
        },
        [disabled, onChange, getNewValue]
    );

    const handlePointerUp = useCallback(() => {
        dragRef.current = false;
    }, []);

    const handleWheel = useCallback(
        (e: React.WheelEvent) => {
            if (disabled) return;
            e.preventDefault();
            const delta = -e.deltaY / 800;
            onChange(
                fromNorm(clamp(norm + delta, 0, 1), min, max, logarithmic, step)
            );
        },
        [disabled, norm, min, max, logarithmic, step, onChange]
    );

    return (
        <div
            className={cn(
                'flex flex-col gap-0.5 select-none',
                disabled && 'opacity-40 pointer-events-none',
                className
            )}
        >
            <div className="flex items-center justify-between">
                <span className="text-[9px] text-text-dim uppercase tracking-widest">
                    {label}
                </span>
                <span className="text-[9px] text-text-secondary font-mono">
                    {fmtValue(value, unit)}
                </span>
            </div>
            <div
                ref={trackRef}
                className="relative h-4 flex items-center cursor-ew-resize"
                style={{ touchAction: 'none' }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
            >
                {/* Track */}
                <div className="absolute inset-x-0 h-px bg-border-bright" />
                {/* Fill */}
                <div
                    className="absolute left-0 h-px bg-neon-cyan"
                    style={{ width: `${norm * 100}%` }}
                />
                {/* Thumb — square terminal-style */}
                <div
                    className="absolute w-2 h-3 bg-neon-cyan -translate-x-1/2 border border-bg"
                    style={{ left: `${norm * 100}%` }}
                />
            </div>
        </div>
    );
}
