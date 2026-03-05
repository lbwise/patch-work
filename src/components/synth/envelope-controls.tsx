'use client';

import { Knob } from './knob';
import { ParamLabel } from './param-label';
import type { ParamDescriptor } from '@/engine/types';
import { getParamValue } from '@/engine/patch';
import type { Patch } from '@/engine/types';
import type { FeedbackLevel } from '@/scoring/types';

interface EnvelopeControlsProps {
    patch: Patch;
    params: ParamDescriptor[];
    onParamChange: (path: string, value: number) => void;
    disabled?: boolean;
    feedback?: Record<string, FeedbackLevel>;
}

export function EnvelopeControls({
    patch,
    params,
    onParamChange,
    disabled = false,
    feedback,
}: EnvelopeControlsProps) {
    const envParams = params.filter((p) => p.group === 'envelope');
    if (envParams.length === 0) return null;

    return (
        <div className="flex flex-col gap-2">
            <div className="text-[10px] text-text-dim uppercase tracking-widest">
                Envelope
            </div>
            <div className="flex gap-4">
                {envParams.map((desc) => (
                    <div
                        key={desc.path}
                        className="flex flex-col items-center gap-1"
                    >
                        <Knob
                            value={getParamValue(patch, desc.path)}
                            min={desc.min}
                            max={desc.max}
                            step={desc.step}
                            label={desc.label}
                            logarithmic={desc.scale === 'logarithmic'}
                            onChange={(v) => onParamChange(desc.path, v)}
                            disabled={disabled}
                        />
                        <ParamLabel
                            value={getParamValue(patch, desc.path)}
                            unit={desc.unit}
                            feedbackLevel={feedback?.[desc.path]}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
