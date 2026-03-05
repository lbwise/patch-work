'use client';

import { useCallback, useRef, type PointerEvent } from 'react';
import { cn, clamp } from '@/lib/utils';

interface KnobProps {
    value: number;
    min: number;
    max: number;
    step?: number;
    label: string;
    onChange: (value: number) => void;
    disabled?: boolean;
    logarithmic?: boolean;
    className?: string;
}

const KNOB_SIZE = 56;
const MIN_ANGLE = -135;
const MAX_ANGLE = 135;

function valueToAngle(
    value: number,
    min: number,
    max: number,
    logarithmic: boolean
): number {
    let normalized: number;
    if (logarithmic && min > 0) {
        const logMin = Math.log(min);
        const logMax = Math.log(max);
        const logVal = Math.log(Math.max(value, min));
        normalized = (logVal - logMin) / (logMax - logMin);
    } else {
        normalized = (value - min) / (max - min);
    }
    return MIN_ANGLE + normalized * (MAX_ANGLE - MIN_ANGLE);
}

function angleToValue(
    angle: number,
    min: number,
    max: number,
    logarithmic: boolean,
    step: number
): number {
    const normalized = (angle - MIN_ANGLE) / (MAX_ANGLE - MIN_ANGLE);
    let value: number;
    if (logarithmic && min > 0) {
        const logMin = Math.log(min);
        const logMax = Math.log(max);
        value = Math.exp(logMin + normalized * (logMax - logMin));
    } else {
        value = min + normalized * (max - min);
    }
    if (step > 0) {
        value = Math.round(value / step) * step;
    }
    return clamp(value, min, max);
}

export function Knob({
    value,
    min,
    max,
    step = 0,
    label,
    onChange,
    disabled = false,
    logarithmic = false,
    className,
}: KnobProps) {
    const dragRef = useRef<{ startY: number; startAngle: number } | null>(null);
    const knobRef = useRef<HTMLDivElement>(null);

    const angle = valueToAngle(value, min, max, logarithmic);

    const handlePointerDown = useCallback(
        (e: PointerEvent) => {
            if (disabled) return;
            e.preventDefault();
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            dragRef.current = { startY: e.clientY, startAngle: angle };
        },
        [disabled, angle]
    );

    const handlePointerMove = useCallback(
        (e: PointerEvent) => {
            if (!dragRef.current || disabled) return;
            const deltaY = dragRef.current.startY - e.clientY;
            const sensitivity = 1.5;
            const newAngle = clamp(
                dragRef.current.startAngle + deltaY * sensitivity,
                MIN_ANGLE,
                MAX_ANGLE
            );
            const newValue = angleToValue(
                newAngle,
                min,
                max,
                logarithmic,
                step
            );
            onChange(newValue);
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
            const delta = -e.deltaY * 0.5;
            const newAngle = clamp(angle + delta, MIN_ANGLE, MAX_ANGLE);
            const newValue = angleToValue(
                newAngle,
                min,
                max,
                logarithmic,
                step
            );
            onChange(newValue);
        },
        [disabled, angle, min, max, logarithmic, step, onChange]
    );

    return (
        <div
            className={cn(
                'flex flex-col items-center gap-1 select-none',
                disabled && 'opacity-40 pointer-events-none',
                className
            )}
        >
            <div
                ref={knobRef}
                className="relative cursor-grab active:cursor-grabbing"
                style={{ width: KNOB_SIZE, height: KNOB_SIZE }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onWheel={handleWheel}
            >
                {/* Outer ring */}
                <div className="absolute inset-0 rounded-full border-2 border-border-bright bg-bg-elevated" />
                {/* Indicator notch */}
                <div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ transform: `rotate(${angle}deg)` }}
                >
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-neon-cyan rounded-full shadow-[0_0_4px_rgba(0,255,255,0.6)]" />
                </div>
                {/* Center dot */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-text-dim" />
                </div>
            </div>
            <span className="text-[10px] text-text-secondary uppercase tracking-wider">
                {label}
            </span>
        </div>
    );
}
