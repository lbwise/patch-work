'use client';

import { useState, useRef } from 'react';
import type { Patch } from '@/engine/types';
import { Slider } from './slider';
import { cn } from '@/lib/utils';

interface EffectsSectionProps {
    patch: Patch;
    activeParamPaths: Set<string>;
    onParamChange: (path: string, value: number) => void;
    onEffectsOrderChange: (order: string[]) => void;
    disabled?: boolean;
}

interface EffectConfig {
    name: string;
    label: string;
    isActive: (patch: Patch) => boolean;
    controls: (props: {
        patch: Patch;
        activeParamPaths: Set<string>;
        onParamChange: (path: string, value: number) => void;
    }) => React.ReactNode;
}

const EFFECT_CONFIGS: Record<string, EffectConfig> = {
    reverb: {
        name: 'reverb',
        label: 'Reverb',
        isActive: (p) => p.reverb.wet > 0,
        controls: ({ patch, activeParamPaths, onParamChange }) => (
            <Slider
                value={patch.reverb.wet}
                min={0}
                max={1}
                label="Wet"
                onChange={(v) => onParamChange('reverb.wet', v)}
                disabled={!activeParamPaths.has('reverb.wet')}
            />
        ),
    },
    delay: {
        name: 'delay',
        label: 'Delay',
        isActive: (p) => p.delay.wet > 0,
        controls: ({ patch, activeParamPaths, onParamChange }) => (
            <>
                <Slider
                    value={patch.delay.wet}
                    min={0}
                    max={1}
                    label="Wet"
                    onChange={(v) => onParamChange('delay.wet', v)}
                    disabled={!activeParamPaths.has('delay.wet')}
                />
                <Slider
                    value={patch.delay.time}
                    min={0.01}
                    max={2}
                    logarithmic
                    label="Time"
                    unit="s"
                    onChange={(v) => onParamChange('delay.time', v)}
                    disabled={!activeParamPaths.has('delay.time')}
                />
            </>
        ),
    },
    distortion: {
        name: 'distortion',
        label: 'Dist',
        isActive: (p) => p.distortion.wet > 0,
        controls: ({ patch, activeParamPaths, onParamChange }) => (
            <>
                <Slider
                    value={patch.distortion.amount}
                    min={0}
                    max={1}
                    label="Drive"
                    onChange={(v) => onParamChange('distortion.amount', v)}
                    disabled={!activeParamPaths.has('distortion.amount')}
                />
                <Slider
                    value={patch.distortion.wet}
                    min={0}
                    max={1}
                    label="Wet"
                    onChange={(v) => onParamChange('distortion.wet', v)}
                    disabled={!activeParamPaths.has('distortion.wet')}
                />
            </>
        ),
    },
    chorus: {
        name: 'chorus',
        label: 'Chorus',
        isActive: (p) => p.chorus.wet > 0,
        controls: ({ patch, activeParamPaths, onParamChange }) => (
            <Slider
                value={patch.chorus.wet}
                min={0}
                max={1}
                label="Wet"
                onChange={(v) => onParamChange('chorus.wet', v)}
                disabled={!activeParamPaths.has('chorus.wet')}
            />
        ),
    },
};

export function EffectsSection({
    patch,
    activeParamPaths,
    onParamChange,
    onEffectsOrderChange,
    disabled = false,
}: EffectsSectionProps) {
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [dragOver, setDragOver] = useState<string | null>(null);
    const draggingRef = useRef<string | null>(null);

    const toggleExpanded = (name: string) => {
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(name)) next.delete(name);
            else next.add(name);
            return next;
        });
    };

    const handleDragStart = (name: string) => {
        draggingRef.current = name;
    };

    const handleDragOver = (e: React.DragEvent, name: string) => {
        e.preventDefault();
        if (draggingRef.current && draggingRef.current !== name) {
            setDragOver(name);
        }
    };

    const handleDrop = (e: React.DragEvent, targetName: string) => {
        e.preventDefault();
        const sourceName = draggingRef.current;
        if (!sourceName || sourceName === targetName) {
            setDragOver(null);
            return;
        }
        const order = [...patch.effectsOrder];
        const fromIdx = order.indexOf(sourceName);
        const toIdx = order.indexOf(targetName);
        if (fromIdx !== -1 && toIdx !== -1) {
            order.splice(fromIdx, 1);
            order.splice(toIdx, 0, sourceName);
            onEffectsOrderChange(order);
        }
        draggingRef.current = null;
        setDragOver(null);
    };

    const handleDragEnd = () => {
        draggingRef.current = null;
        setDragOver(null);
    };

    return (
        <div className="flex flex-col gap-0.5 h-full">
            <div className="text-[10px] text-text-dim uppercase tracking-widest mb-1">
                FX Chain
            </div>
            <div className="flex flex-col gap-0.5">
                {patch.effectsOrder.map((name) => {
                    const cfg = EFFECT_CONFIGS[name];
                    if (!cfg) return null;
                    const isActive = cfg.isActive(patch);
                    const isExpanded = expanded.has(name);
                    const isDropTarget = dragOver === name;

                    return (
                        <div
                            key={name}
                            draggable={!disabled}
                            onDragStart={() => handleDragStart(name)}
                            onDragOver={(e) => handleDragOver(e, name)}
                            onDrop={(e) => handleDrop(e, name)}
                            onDragEnd={handleDragEnd}
                            className={cn(
                                'border transition-all',
                                isActive ? 'border-neon-magenta/60' : 'border-border',
                                isDropTarget && 'border-neon-cyan bg-neon-cyan/5',
                            )}
                        >
                            {/* Accordion header */}
                            <button
                                onClick={() => toggleExpanded(name)}
                                className={cn(
                                    'flex items-center gap-1.5 w-full px-2 py-1 text-left',
                                    !disabled && 'cursor-pointer'
                                )}
                            >
                                <span className="text-[9px] text-text-dim select-none flex-shrink-0">
                                    {isExpanded ? '▼' : '▶'}
                                </span>
                                <span
                                    className={cn(
                                        'text-[10px] uppercase tracking-widest font-bold flex-1',
                                        isActive ? 'text-neon-magenta' : 'text-text-dim'
                                    )}
                                >
                                    {cfg.label}
                                </span>
                                {isActive && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-neon-magenta flex-shrink-0" />
                                )}
                            </button>

                            {/* Expanded controls */}
                            {isExpanded && (
                                <div className="px-2 pb-2 flex flex-col gap-1 border-t border-border">
                                    {cfg.controls({ patch, activeParamPaths, onParamChange })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
