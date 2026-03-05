'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface GainMeterProps {
    getLevel: () => number; // dBFS; 0 = full scale, positive = clipping
    className?: string;
}

const DB_MIN = -60;
const DB_MAX = 0;
const CLIP_DB = 0;       // at or above this = clipping
const CLIP_HOLD_MS = 1500;

function dbToNorm(db: number): number {
    if (!isFinite(db)) return 0;
    return Math.max(0, Math.min(1, (db - DB_MIN) / (DB_MAX - DB_MIN)));
}

export function GainMeter({ getLevel, className }: GainMeterProps) {
    const [norm, setNorm] = useState(0);
    const [clip, setClip] = useState(false);
    const clipTimeRef = useRef(0);
    const clippingRef = useRef(false);
    const rafRef = useRef(0);

    useEffect(() => {
        const tick = () => {
            const db = getLevel();
            setNorm(dbToNorm(db));

            if (db >= CLIP_DB) {
                clipTimeRef.current = Date.now();
                if (!clippingRef.current) {
                    clippingRef.current = true;
                    setClip(true);
                }
            } else if (clippingRef.current && Date.now() - clipTimeRef.current > CLIP_HOLD_MS) {
                clippingRef.current = false;
                setClip(false);
            }

            rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafRef.current);
    }, [getLevel]);

    return (
        <div className={cn('flex flex-col items-center gap-1', className)}>
            {/* Clip indicator — stays lit for CLIP_HOLD_MS after clipping */}
            <div
                className={cn(
                    'w-2.5 h-1.5 rounded-sm transition-colors duration-100',
                    clip ? 'bg-red-500 shadow-[0_0_6px_rgba(255,0,0,0.8)]' : 'bg-bg-elevated border border-border'
                )}
                title="Clip"
            />

            {/* Meter bar */}
            <div className="relative w-2.5 h-20 bg-bg-elevated border border-border rounded-sm overflow-hidden">
                {/* Level fill — grows from bottom */}
                <div
                    className="absolute bottom-0 w-full rounded-sm"
                    style={{
                        height: `${norm * 100}%`,
                        background: 'linear-gradient(to top, #00ffcc 0%, #ccff00 60%, #ffaa00 80%, #ff2244 100%)',
                        transition: 'height 30ms linear',
                    }}
                />
                {/* -6 dB marker */}
                <div
                    className="absolute w-full h-px bg-white/20"
                    style={{ bottom: `${dbToNorm(-6) * 100}%` }}
                />
                {/* -12 dB marker */}
                <div
                    className="absolute w-full h-px bg-white/10"
                    style={{ bottom: `${dbToNorm(-12) * 100}%` }}
                />
            </div>

            <span className="text-[8px] text-text-dim uppercase tracking-wider leading-none">dB</span>
        </div>
    );
}
