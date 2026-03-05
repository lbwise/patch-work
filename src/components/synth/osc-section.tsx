'use client';

import type { Patch } from '@/engine/types';
import { NOISE_TYPES } from '@/engine/constants';
import { WaveformSelect } from './waveform-select';
import { Slider } from './slider';
import { cn } from '@/lib/utils';

interface OscSectionProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}

interface OscColumnProps {
    label: string;
    waveform: number;
    tune: number;
    detune: number;
    pulseWidth: number;
    gain: number;
    pathPrefix: 'osc1' | 'osc2';
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}

function OscColumn({
    label,
    waveform,
    tune,
    detune,
    pulseWidth,
    gain,
    pathPrefix,
    activeParamPaths,
    onParamChange,
}: OscColumnProps) {
    const p = (key: string) => `${pathPrefix}.${key}`;
    const active = (key: string) => activeParamPaths.has(p(key));
    const allDim = !active('waveform') && !active('tune') && !active('detune') && !active('gain');
    const isPulse = Math.round(waveform) === 4;

    return (
        <div className="flex flex-col gap-2 flex-1 min-w-0 justify-between overflow-hidden">
            <div className={cn('text-[10px] uppercase tracking-widest', allDim ? 'text-text-dim' : 'text-neon-cyan')}>
                {label}
            </div>
            <div className={cn(!active('waveform') ? 'opacity-40 pointer-events-none' : '')}>
                <WaveformSelect
                    value={waveform}
                    onChange={(v) => onParamChange(p('waveform'), v)}
                    disabled={false}
                />
            </div>
            <Slider
                value={tune}
                min={-24}
                max={24}
                step={1}
                label="Tune"
                unit="st"
                onChange={(v) => onParamChange(p('tune'), v)}
                disabled={!active('tune')}
            />
            <Slider
                value={detune}
                min={-100}
                max={100}
                step={1}
                label="Detune"
                unit="ct"
                onChange={(v) => onParamChange(p('detune'), v)}
                disabled={!active('detune')}
            />
            {isPulse && (
                <Slider
                    value={pulseWidth}
                    min={0.01}
                    max={0.99}
                    label="PW"
                    onChange={(v) => onParamChange(p('pulseWidth'), v)}
                    disabled={!active('pulseWidth')}
                />
            )}
            <Slider
                value={gain}
                min={0}
                max={1}
                label="Level"
                onChange={(v) => onParamChange(p('gain'), v)}
                disabled={!active('gain')}
            />
        </div>
    );
}

function NoiseColumn({
    type,
    gain,
    activeParamPaths,
    onParamChange,
}: {
    type: number;
    gain: number;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}) {
    const allDim = !activeParamPaths.has('noise.type') && !activeParamPaths.has('noise.gain');

    return (
        <div className="flex flex-col gap-2 flex-1 min-w-0 justify-between overflow-hidden">
            <div className={cn('text-[10px] uppercase tracking-widest', allDim ? 'text-text-dim' : 'text-neon-cyan')}>
                Noise
            </div>
            {/* Noise type selector */}
            <div className={cn('flex flex-col items-center gap-1', !activeParamPaths.has('noise.type') ? 'opacity-40 pointer-events-none' : '')}>
                <div className="flex gap-0.5">
                    {NOISE_TYPES.map((t, i) => (
                        <button
                            key={t}
                            onClick={() => onParamChange('noise.type', i)}
                            className={cn(
                                'flex-1 h-7 text-[9px] font-mono border uppercase tracking-wider transition-all',
                                Math.round(type) === i
                                    ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10'
                                    : 'border-border text-text-dim hover:text-text-secondary hover:border-border-bright'
                            )}
                            title={t}
                        >
                            {t[0].toUpperCase()}
                        </button>
                    ))}
                </div>
                <span className="text-[10px] text-text-secondary uppercase tracking-wider">Type</span>
            </div>
            <Slider
                value={gain}
                min={0}
                max={1}
                label="Level"
                onChange={(v) => onParamChange('noise.gain', v)}
                disabled={!activeParamPaths.has('noise.gain')}
            />
        </div>
    );
}

export function OscSection({ patch, activeParamPaths, onParamChange }: OscSectionProps) {
    return (
        <div className="flex flex-col gap-2 h-full min-h-0">
            <div className="text-[10px] text-text-dim uppercase tracking-widest">
                Oscillators
            </div>
            <div className="flex gap-3 flex-1 min-h-0 overflow-hidden">
                <OscColumn
                    label="OSC 1"
                    waveform={patch.osc1.waveform}
                    tune={patch.osc1.tune}
                    detune={patch.osc1.detune}
                    pulseWidth={patch.osc1.pulseWidth}
                    gain={patch.osc1.gain}
                    pathPrefix="osc1"
                    activeParamPaths={activeParamPaths}
                    onParamChange={onParamChange}
                />
                <div className="w-px bg-border flex-shrink-0" />
                <OscColumn
                    label="OSC 2"
                    waveform={patch.osc2.waveform}
                    tune={patch.osc2.tune}
                    detune={patch.osc2.detune}
                    pulseWidth={patch.osc2.pulseWidth}
                    gain={patch.osc2.gain}
                    pathPrefix="osc2"
                    activeParamPaths={activeParamPaths}
                    onParamChange={onParamChange}
                />
                <div className="w-px bg-border flex-shrink-0" />
                <NoiseColumn
                    type={patch.noise.type}
                    gain={patch.noise.gain}
                    activeParamPaths={activeParamPaths}
                    onParamChange={onParamChange}
                />
            </div>
        </div>
    );
}
