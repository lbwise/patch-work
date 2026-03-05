'use client';

import type { Patch } from '@/engine/types';
import { FILTER_TYPES } from '@/engine/constants';
import { Slider } from './slider';
import { cn } from '@/lib/utils';

interface FilterSectionProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}

const FILTER_ICONS: Record<string, string> = {
    lowpass: 'LP',
    highpass: 'HP',
    bandpass: 'BP',
    notch: 'NT',
};

export function FilterSection({ patch, activeParamPaths, onParamChange }: FilterSectionProps) {
    const typeDisabled = !activeParamPaths.has('filter.type');
    const currentType = Math.round(patch.filter.type);

    return (
        <div className="flex flex-col gap-2 h-full justify-between">
            <div className="text-[10px] text-text-dim uppercase tracking-widest">
                Filter
            </div>

            {/* Filter type selector */}
            <div className={cn('flex flex-col gap-1', typeDisabled && 'opacity-40 pointer-events-none')}>
                <div className="flex gap-1">
                    {FILTER_TYPES.map((type, i) => (
                        <button
                            key={type}
                            onClick={() => onParamChange('filter.type', i)}
                            className={cn(
                                'flex-1 h-7 text-[10px] font-mono border uppercase tracking-wider transition-all',
                                currentType === i
                                    ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                                    : 'border-border text-text-dim hover:text-text-secondary hover:border-border-bright'
                            )}
                            title={type}
                        >
                            {FILTER_ICONS[type]}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <Slider
                    value={patch.filter.frequency}
                    min={20}
                    max={20000}
                    logarithmic
                    label="Cutoff"
                    unit="Hz"
                    onChange={(v) => onParamChange('filter.frequency', v)}
                    disabled={!activeParamPaths.has('filter.frequency')}
                />
                <Slider
                    value={patch.filter.resonance}
                    min={0}
                    max={20}
                    label="Resonance"
                    unit="Q"
                    onChange={(v) => onParamChange('filter.resonance', v)}
                    disabled={!activeParamPaths.has('filter.resonance')}
                />
                <Slider
                    value={patch.filter.envAmount}
                    min={0}
                    max={10000}
                    label="Env Amt"
                    unit="Hz"
                    onChange={(v) => onParamChange('filter.envAmount', v)}
                    disabled={!activeParamPaths.has('filter.envAmount')}
                />
            </div>
        </div>
    );
}
