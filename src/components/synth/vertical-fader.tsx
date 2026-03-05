'use client';

import { useCallback, useRef } from 'react';
import { cn, clamp } from '@/lib/utils';

interface VerticalFaderProps {
    value: number;
    min: number;
    max: number;
    step?: number;
    logarithmic?: boolean;
    unit?: string;
    onChange: (value: number) => void;
    disabled?: boolean;
    className?: string;
}

const TRACK_H = 56;

function toNorm(v: number, min: number, max: number, log: boolean): number {
    if (log && min > 0) {
        const logMin = Math.log(min);
        const logMax = Math.log(max);
        return (Math.log(Math.max(v, min)) - logMin) / (logMax - logMin);
    }
    return (v - min) / (max - min);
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

export function VerticalFader({
    value,
    min,
    max,
    step = 0,
    logarithmic = false,
    unit = '',
    onChange,
    disabled = false,
    className,
}: VerticalFaderProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ startY: number; startNorm: number } | null>(null);

    const norm = toNorm(value, min, max, logarithmic);

    const handlePointerDown = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (disabled) return;
            e.preventDefault();
            trackRef.current?.setPointerCapture(e.pointerId);
            dragRef.current = { startY: e.clientY, startNorm: norm };
        },
        [disabled, norm]
    );

    const handlePointerMove = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (!dragRef.current || disabled) return;
            const delta = (dragRef.current.startY - e.clientY) / TRACK_H;
            const newNorm = clamp(dragRef.current.startNorm + delta, 0, 1);
            onChange(fromNorm(newNorm, min, max, logarithmic, step));
        },
        [disabled, min, max, logarithmic, step, onChange]
    );

    const handlePointerUp = useCallback(() => {
        dragRef.current = null;
    }, []);

    const handleWheel = useCallback(
        (e: React.WheelEvent) => {
            if (disabled) return;
            e.preventDefault();
            const delta = -e.deltaY / 600;
            onChange(
                fromNorm(clamp(norm + delta, 0, 1), min, max, logarithmic, step)
            );
        },
        [disabled, norm, min, max, logarithmic, step, onChange]
    );

    const thumbTopPct = (1 - norm) * 100;

    const fmtVal =
        unit === 's'
            ? value >= 1
                ? `${value.toFixed(1)}`
                : `${Math.round(value * 1000)}`
            : value.toFixed(2);

    return (
        <div
            className={cn(
                'flex flex-col items-center gap-0.5 select-none',
                disabled && 'opacity-40 pointer-events-none',
                className
            )}
        >
            <div
                ref={trackRef}
                className="relative flex justify-center cursor-ns-resize"
                style={{ width: 20, height: TRACK_H, touchAction: 'none' }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
            >
                {/* Track line */}
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-border-bright" />
                {/* Fill */}
                <div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px bg-neon-cyan"
                    style={{ height: `${norm * 100}%` }}
                />
                {/* T-handle */}
                <div
                    className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{ top: `${thumbTopPct}%` }}
                >
                    <div className="w-4 h-0.5 bg-neon-cyan" />
                </div>
            </div>
            <span className="text-[8px] text-text-dim font-mono">{fmtVal}</span>
        </div>
    );
}
