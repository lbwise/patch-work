'use client';

import { cn } from '@/lib/utils';
import { WAVEFORM_TYPES } from '@/engine/constants';

interface WaveformSelectProps {
    value: number;
    onChange: (index: number) => void;
    disabled?: boolean;
}

const WAVEFORM_ICONS: Record<string, string> = {
    sine: '~',
    square: '□',
    sawtooth: '/|',
    triangle: '△',
    pulse: '⊓',
};

export function WaveformSelect({
    value,
    onChange,
    disabled = false,
}: WaveformSelectProps) {
    return (
        <div className="flex flex-col items-center gap-1">
            <div className="flex gap-0.5 flex-wrap">
                {WAVEFORM_TYPES.map((type, i) => (
                    <button
                        key={type}
                        onClick={() => onChange(i)}
                        disabled={disabled}
                        className={cn(
                            'w-8 h-7 text-xs font-mono border transition-all duration-150',
                            'disabled:opacity-40 disabled:cursor-not-allowed',
                            i === value
                                ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                                : 'border-border text-text-dim hover:text-text-secondary hover:border-border-bright'
                        )}
                        title={type}
                    >
                        {WAVEFORM_ICONS[type]}
                    </button>
                ))}
            </div>
            <span className="text-[10px] text-text-secondary uppercase tracking-wider">
                Wave
            </span>
        </div>
    );
}
