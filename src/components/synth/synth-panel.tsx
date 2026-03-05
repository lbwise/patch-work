'use client';

import type { Patch } from '@/engine/types';
import { OscSection } from './osc-section';
import { LfoSection } from './lfo-section';
import { FilterSection } from './filter-section';
import { EnvelopeSection } from './envelope-section';
import { EffectsSection } from './effects-section';
import { OutputSection } from './output-section';
import { PianoKeyboard } from './piano-keyboard';

interface SynthPanelProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
    onEffectsOrderChange: (order: string[]) => void;
    disabled?: boolean;
    activeNotes?: Set<number>;
    getLevel?: () => number;
}

export function SynthPanel({
    patch,
    activeParamPaths,
    onParamChange,
    onEffectsOrderChange,
    disabled = false,
    activeNotes,
    getLevel,
}: SynthPanelProps) {
    const effectivePaths = disabled ? new Set<string>() : activeParamPaths;

    return (
        <div
            className="grid h-full w-full"
            style={{
                gridTemplateColumns: '1fr 1fr 1fr 1fr',
                gridTemplateRows: 'minmax(0, 1fr) auto 52px',
            }}
        >
            {/* Row 1, col 1-2: Oscillators */}
            <div className="col-[1/3] row-[1/2] p-2 border-b border-r border-border overflow-hidden flex flex-col">
                <OscSection
                    patch={patch}
                    activeParamPaths={effectivePaths}
                    onParamChange={onParamChange}
                />
            </div>

            {/* Row 1, col 3: Filter */}
            <div className="col-[3/4] row-[1/2] p-2 border-b border-r border-border overflow-hidden">
                <FilterSection
                    patch={patch}
                    activeParamPaths={effectivePaths}
                    onParamChange={onParamChange}
                />
            </div>

            {/* Row 1, col 4: LFO */}
            <div className="col-[4/5] row-[1/2] p-2 border-b border-border overflow-hidden">
                <LfoSection
                    patch={patch}
                    activeParamPaths={effectivePaths}
                    onParamChange={onParamChange}
                />
            </div>

            {/* Row 2, col 1-2: Envelope */}
            <div className="col-[1/3] row-[2/3] p-2 border-b border-r border-border overflow-hidden">
                <EnvelopeSection
                    patch={patch}
                    activeParamPaths={effectivePaths}
                    onParamChange={onParamChange}
                />
            </div>

            {/* Row 2, col 3: FX Chain */}
            <div className="col-[3/4] row-[2/3] p-2 border-b border-r border-border overflow-hidden">
                <EffectsSection
                    patch={patch}
                    activeParamPaths={effectivePaths}
                    onParamChange={onParamChange}
                    onEffectsOrderChange={onEffectsOrderChange}
                    disabled={disabled}
                />
            </div>

            {/* Row 2, col 4: Output */}
            <div className="col-[4/5] row-[2/3] p-2 border-b border-border overflow-hidden">
                <OutputSection
                    patch={patch}
                    activeParamPaths={effectivePaths}
                    onParamChange={onParamChange}
                    getLevel={getLevel}
                />
            </div>

            {/* Row 3, col 1-4: Piano keyboard (full width) */}
            <div className="col-[1/5] row-[3/4] px-2 py-1">
                <PianoKeyboard activeNotes={activeNotes} />
            </div>
        </div>
    );
}
