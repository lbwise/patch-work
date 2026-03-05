'use client';

import type { Patch } from '@/engine/types';
import { Knob } from './knob';
import { Slider } from './slider';
import { GainMeter } from './gain-meter';
import { cn } from '@/lib/utils';

interface OutputSectionProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
    getLevel?: () => number;
}

const VOICE_COUNTS = [1, 2, 3, 4] as const;

export function OutputSection({ patch, activeParamPaths, onParamChange, getLevel }: OutputSectionProps) {
    const voices = Math.round(patch.output.voices);
    const voicesDisabled = !activeParamPaths.has('output.voices');
    const spreadDisabled = !activeParamPaths.has('output.unisonDetune');
    const gainDisabled = !activeParamPaths.has('output.gain');

    return (
        <div className="flex flex-col gap-2 items-center h-full justify-center">
            <div className="text-[10px] text-text-dim uppercase tracking-widest self-stretch">
                Out
            </div>

            {/* Voices */}
            <div className={cn('flex flex-col gap-1 w-full', voicesDisabled && 'opacity-40 pointer-events-none')}>
                <div className="flex gap-1">
                    {VOICE_COUNTS.map((n) => (
                        <button
                            key={n}
                            onClick={() => onParamChange('output.voices', n)}
                            className={cn(
                                'flex-1 h-6 text-xs font-mono border transition-all',
                                voices === n
                                    ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                                    : 'border-border text-text-dim hover:text-text-secondary hover:border-border-bright'
                            )}
                        >
                            {n}
                        </button>
                    ))}
                </div>
                <span className="text-[9px] text-text-dim uppercase tracking-wider text-center">
                    Voices
                </span>
            </div>

            {/* Unison spread — only meaningful when voices > 1 */}
            <div className={cn('w-full', voices <= 1 && 'opacity-30 pointer-events-none')}>
                <Slider
                    value={patch.output.unisonDetune}
                    min={0}
                    max={50}
                    step={0}
                    label="Spread"
                    unit="ct"
                    onChange={(v) => onParamChange('output.unisonDetune', v)}
                    disabled={spreadDisabled}
                />
            </div>

            {/* Volume + meter side by side */}
            <div className="flex items-end gap-2">
                <Knob
                    value={patch.output.gain}
                    min={0}
                    max={1}
                    label="Vol"
                    onChange={(v) => onParamChange('output.gain', v)}
                    disabled={gainDisabled}
                />
                {getLevel && <GainMeter getLevel={getLevel} />}
            </div>
        </div>
    );
}
