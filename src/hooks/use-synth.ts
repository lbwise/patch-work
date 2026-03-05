'use client';

import { useRef, useEffect } from 'react';
import { SynthController } from '@/engine/synth-controller';
import type { Patch } from '@/engine/types';

export function useSynth() {
    const controllerRef = useRef<SynthController | null>(null);

    useEffect(() => {
        const controller = new SynthController();
        controllerRef.current = controller;
        return () => {
            controller.dispose();
            controllerRef.current = null;
        };
    }, []);

    const applyPatch = (patch: Patch) => {
        controllerRef.current?.applyPatch(patch);
    };

    const updateParam = (path: string, value: number) => {
        controllerRef.current?.updateParam(path, value);
    };

    const setEffectsOrder = (order: string[]) => {
        controllerRef.current?.setEffectsOrder(order);
    };

    const noteOn = (frequency: number) => {
        controllerRef.current?.noteOn(frequency);
    };

    const noteOff = (frequency: number) => {
        controllerRef.current?.noteOff(frequency);
    };

    const playNote = (frequency: number, duration: number) => {
        controllerRef.current?.playNote(frequency, duration);
    };

    const getLevel = () => controllerRef.current?.getLevel() ?? -Infinity;

    return { applyPatch, updateParam, setEffectsOrder, noteOn, noteOff, playNote, getLevel };
}
