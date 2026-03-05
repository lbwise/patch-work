'use client';

import { Knob } from './knob';
import { ParamLabel } from './param-label';
import type { ParamDescriptor } from '@/engine/types';
import { getParamValue } from '@/engine/patch';
import type { Patch } from '@/engine/types';
import type { FeedbackLevel } from '@/scoring/types';

interface FilterControlsProps {
    patch: Patch;
    params: ParamDescriptor[];
    onParamChange: (path: string, value: number) => void;
    disabled?: boolean;
    feedback?: Record<string, FeedbackLevel>;
}

export function FilterControls({
    patch,
    params,
    onParamChange,
    disabled = false,
    feedback,
}: FilterControlsProps) {
    const filterParams = params.filter((p) => p.group === 'filter');
    if (filterParams.length === 0) return null;

    return (
        <div className="flex flex-col gap-2">
            <div className="text-[10px] text-text-dim uppercase tracking-widest">
                Filter
            </div>
            <div className="flex gap-4">
                {filterParams.map((desc) => (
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
