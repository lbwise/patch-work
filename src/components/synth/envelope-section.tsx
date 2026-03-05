'use client';

import type { Patch } from '@/engine/types';
import { VerticalFader } from './vertical-fader';
import { cn } from '@/lib/utils';

interface EnvelopeSectionProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}

interface FaderColProps {
    label: string;
    path: string;
    value: number;
    min: number;
    max: number;
    logarithmic?: boolean;
    unit?: string;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
}

function FaderCol({
    label,
    path,
    value,
    min,
    max,
    logarithmic,
    unit,
    activeParamPaths,
    onParamChange,
}: FaderColProps) {
    const disabled = !activeParamPaths.has(path);
    return (
        <div className="flex flex-col items-center gap-1">
            <VerticalFader
                value={value}
                min={min}
                max={max}
                logarithmic={logarithmic}
                unit={unit}
                onChange={(v) => onParamChange(path, v)}
                disabled={disabled}
            />
            <span
                className={cn(
                    'text-[9px] uppercase tracking-wider',
                    disabled ? 'text-text-dim' : 'text-text-secondary'
                )}
            >
                {label}
            </span>
        </div>
    );
}

export function EnvelopeSection({
    patch,
    activeParamPaths,
    onParamChange,
}: EnvelopeSectionProps) {
    const filterEnvDisabled =
        !activeParamPaths.has('filterEnvelope.attack') &&
        !activeParamPaths.has('filterEnvelope.decay') &&
        !activeParamPaths.has('filterEnvelope.sustain') &&
        !activeParamPaths.has('filterEnvelope.release');

    return (
        <div className="flex flex-col gap-2">
            <div className="text-[10px] text-text-dim uppercase tracking-widest">
                Envelope
            </div>
            <div className="flex gap-4">
                {/* AMP envelope */}
                <div className="flex flex-col gap-1">
                    <div className="text-[9px] text-neon-cyan uppercase tracking-widest text-center">
                        AMP
                    </div>
                    <div className="flex gap-3">
                        <FaderCol
                            label="A"
                            path="envelope.attack"
                            value={patch.envelope.attack}
                            min={0.001}
                            max={2}
                            logarithmic
                            unit="s"
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                        <FaderCol
                            label="D"
                            path="envelope.decay"
                            value={patch.envelope.decay}
                            min={0.001}
                            max={2}
                            logarithmic
                            unit="s"
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                        <FaderCol
                            label="S"
                            path="envelope.sustain"
                            value={patch.envelope.sustain}
                            min={0}
                            max={1}
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                        <FaderCol
                            label="R"
                            path="envelope.release"
                            value={patch.envelope.release}
                            min={0.001}
                            max={5}
                            logarithmic
                            unit="s"
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                    </div>
                </div>

                <div className="w-px bg-border" />

                {/* Filter envelope */}
                <div
                    className={cn(
                        'flex flex-col gap-1',
                        filterEnvDisabled && 'opacity-40'
                    )}
                >
                    <div
                        className={cn(
                            'text-[9px] uppercase tracking-widest text-center',
                            filterEnvDisabled
                                ? 'text-text-dim'
                                : 'text-neon-magenta'
                        )}
                    >
                        FILT ENV
                    </div>
                    <div className="flex gap-3">
                        <FaderCol
                            label="A"
                            path="filterEnvelope.attack"
                            value={patch.filterEnvelope.attack}
                            min={0.001}
                            max={2}
                            logarithmic
                            unit="s"
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                        <FaderCol
                            label="D"
                            path="filterEnvelope.decay"
                            value={patch.filterEnvelope.decay}
                            min={0.001}
                            max={2}
                            logarithmic
                            unit="s"
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                        <FaderCol
                            label="S"
                            path="filterEnvelope.sustain"
                            value={patch.filterEnvelope.sustain}
                            min={0}
                            max={1}
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                        <FaderCol
                            label="R"
                            path="filterEnvelope.release"
                            value={patch.filterEnvelope.release}
                            min={0.001}
                            max={5}
                            logarithmic
                            unit="s"
                            activeParamPaths={activeParamPaths}
                            onParamChange={onParamChange}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
