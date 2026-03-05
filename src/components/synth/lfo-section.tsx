'use client';

import type { Patch } from '@/engine/types';
import { LFO_SHAPES, LFO_TARGETS } from '@/engine/constants';
import { Slider } from './slider';
import { cn } from '@/lib/utils';

interface LfoSectionProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}

const LFO_SHAPE_ICONS: Record<string, string> = {
    sine: '~',
    triangle: '△',
    square: '□',
    sawtooth: '/|',
};

const LFO_TARGET_LABELS: Record<string, string> = {
    filter: 'FLT',
    osc1: 'O1',
    osc2: 'O2',
    both: 'OSC',
    amplitude: 'AMP',
};

export function LfoSection({ patch, activeParamPaths, onParamChange }: LfoSectionProps) {
    const shapeDisabled = !activeParamPaths.has('lfo.shape');
    const targetDisabled = !activeParamPaths.has('lfo.target');
    const currentShape = Math.round(patch.lfo.shape);
    const currentTarget = Math.round(patch.lfo.target);

    return (
        <div className="flex flex-col gap-2 h-full justify-between">
            <div className="text-[10px] text-text-dim uppercase tracking-widest">
                LFO
            </div>

            {/* Shape */}
            <div className={cn('flex flex-col gap-1', shapeDisabled && 'opacity-40 pointer-events-none')}>
                <div className="flex gap-0.5">
                    {LFO_SHAPES.map((shape, i) => (
                        <button
                            key={shape}
                            onClick={() => onParamChange('lfo.shape', i)}
                            className={cn(
                                'flex-1 h-6 text-xs font-mono border transition-all',
                                currentShape === i
                                    ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                                    : 'border-border text-text-dim hover:text-text-secondary hover:border-border-bright'
                            )}
                            title={shape}
                        >
                            {LFO_SHAPE_ICONS[shape]}
                        </button>
                    ))}
                </div>
                <span className="text-[9px] text-text-dim uppercase tracking-wider text-center">Shape</span>
            </div>

            {/* Target */}
            <div className={cn('flex flex-col gap-1', targetDisabled && 'opacity-40 pointer-events-none')}>
                <div className="flex gap-0.5">
                    {LFO_TARGETS.map((target, i) => (
                        <button
                            key={target}
                            onClick={() => onParamChange('lfo.target', i)}
                            className={cn(
                                'flex-1 h-6 text-[9px] font-mono border uppercase tracking-wider transition-all',
                                currentTarget === i
                                    ? 'border-neon-magenta text-neon-magenta bg-neon-magenta/10'
                                    : 'border-border text-text-dim hover:text-text-secondary hover:border-border-bright'
                            )}
                            title={target}
                        >
                            {LFO_TARGET_LABELS[target]}
                        </button>
                    ))}
                </div>
                <span className="text-[9px] text-text-dim uppercase tracking-wider text-center">Target</span>
            </div>

            <Slider
                value={patch.lfo.rate}
                min={0.1}
                max={20}
                logarithmic
                label="Rate"
                unit="Hz"
                onChange={(v) => onParamChange('lfo.rate', v)}
                disabled={!activeParamPaths.has('lfo.rate')}
            />
            <Slider
                value={patch.lfo.amount}
                min={0}
                max={1}
                label="Amount"
                onChange={(v) => onParamChange('lfo.amount', v)}
                disabled={!activeParamPaths.has('lfo.amount')}
            />
        </div>
    );
}
