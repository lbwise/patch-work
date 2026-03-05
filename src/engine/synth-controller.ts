import * as Tone from 'tone';
import { Voice } from './voice';
import type { Patch } from './types';
import { applyPatchToVoice, applyParamToVoice } from './patch';

/**
 * SynthController — polyphonic voice allocator.
 *
 * output.voices controls the polyphony limit (1–4 simultaneous notes).
 * Each noteOn allocates a free voice; if all are busy the oldest is stolen.
 * output.unisonDetune adds a subtle random pitch variation per note (chorus effect).
 * Output gain is normalized by 1/√N so loudness stays consistent.
 */
export class SynthController {
    private voices: Voice[] = [];
    /** frequency → voice index */
    private noteMap = new Map<number, number>();
    /** When each voice was last triggered (for oldest-first stealing) */
    private voiceTimes: number[] = [];
    private currentPatch: Patch | null = null;
    private disposed = false;

    /** All voices → masterGain → destination + meter */
    private masterGain: Tone.Gain;
    private meter: Tone.Meter;

    constructor() {
        this.masterGain = new Tone.Gain(1);
        this.meter = new Tone.Meter({ smoothing: 0.85 });
        this.masterGain.connect(Tone.getDestination());
        this.masterGain.connect(this.meter);

        this.voices.push(this.createVoice());
        this.voiceTimes.push(0);
    }

    /** Returns current output level in dBFS (−∞ to 0, positive = clipping). */
    getLevel(): number {
        const v = this.meter.getValue();
        return Array.isArray(v) ? v[0] : v;
    }

    private resizePool(count: number): void {
        while (this.voices.length < count) {
            const voice = this.createVoice();
            this.voices.push(voice);
            this.voiceTimes.push(0);
        }
        while (this.voices.length > count) {
            const idx = this.voices.length - 1;
            // Evict any note mapped to this slot
            for (const [freq, i] of this.noteMap) {
                if (i === idx) { this.noteMap.delete(freq); break; }
            }
            this.voices.pop()!.dispose();
            this.voiceTimes.pop();
        }
    }

    private createVoice(): Voice {
        const voice = new Voice();
        voice.connect(this.masterGain);
        if (this.currentPatch) {
            applyPatchToVoice(this.currentPatch, voice);
            voice.setOutputGain(this.normalizedGain());
        }
        return voice;
    }

    private normalizedGain(): number {
        const gain = this.currentPatch?.output.gain ?? 0.7;
        return gain / Math.sqrt(this.voices.length);
    }

    /** Find a free voice slot, or steal the oldest active one. */
    private allocate(frequency: number): number {
        // Re-trigger the same note if already playing
        if (this.noteMap.has(frequency)) return this.noteMap.get(frequency)!;

        const used = new Set(this.noteMap.values());

        // Find a free slot
        for (let i = 0; i < this.voices.length; i++) {
            if (!used.has(i)) return i;
        }

        // Voice steal: oldest triggered voice
        let stealIdx = 0;
        let oldest = Infinity;
        for (let i = 0; i < this.voices.length; i++) {
            if (this.voiceTimes[i] < oldest) { oldest = this.voiceTimes[i]; stealIdx = i; }
        }
        // Release the stolen note from the map
        for (const [freq, i] of this.noteMap) {
            if (i === stealIdx) { this.noteMap.delete(freq); break; }
        }
        return stealIdx;
    }

    // ── Public API ─────────────────────────────────────────────────────────────

    applyPatch(patch: Patch): void {
        if (this.disposed) return;
        this.currentPatch = patch;

        const count = Math.max(1, Math.min(4, Math.round(patch.output.voices)));
        this.resizePool(count);

        const gainNorm = patch.output.gain / Math.sqrt(count);
        this.voices.forEach((v) => {
            applyPatchToVoice(patch, v);
            v.setOutputGain(gainNorm);
        });
    }

    updateParam(path: string, value: number): void {
        if (this.disposed) return;

        // Keep currentPatch in sync
        if (this.currentPatch) {
            const [group, key] = path.split('.') as [keyof Patch, string];
            this.currentPatch = {
                ...this.currentPatch,
                [group]: { ...(this.currentPatch[group] as object), [key]: value },
            };
        }

        if (path === 'output.voices') {
            const count = Math.max(1, Math.min(4, Math.round(value)));
            this.resizePool(count);
            const gainNorm = this.normalizedGain();
            this.voices.forEach((v) => v.setOutputGain(gainNorm));
            return;
        }
        if (path === 'output.gain') {
            const gainNorm = value / Math.sqrt(this.voices.length);
            this.voices.forEach((v) => v.setOutputGain(gainNorm));
            return;
        }
        if (path === 'output.unisonDetune') return; // applied per noteOn

        this.voices.forEach((v) => applyParamToVoice(v, path, value));
    }

    setEffectsOrder(order: string[]): void {
        if (this.disposed) return;
        this.voices.forEach((v) => v.setEffectsOrder(order));
    }

    noteOn(frequency: number): void {
        if (this.disposed) return;
        const idx = this.allocate(frequency);
        this.noteMap.set(frequency, idx);
        this.voiceTimes[idx] = Date.now();

        // Apply unisonDetune as a per-note random pitch variation (chorus effect)
        const spread = this.currentPatch?.output.unisonDetune ?? 0;
        this.voices[idx].setUnisonOffset(spread > 0 ? (Math.random() - 0.5) * spread : 0);

        this.voices[idx].noteOn(frequency);
    }

    noteOff(frequency: number): void {
        if (this.disposed) return;
        const idx = this.noteMap.get(frequency);
        if (idx !== undefined) {
            this.voices[idx].noteOff();
            this.noteMap.delete(frequency);
        }
    }

    playNote(frequency: number, duration: number): void {
        if (this.disposed) return;
        this.voices[0].playNote(frequency, duration);
    }

    dispose(): void {
        if (this.disposed) return;
        this.disposed = true;
        this.voices.forEach((v) => v.dispose());
        this.voices = [];
        this.masterGain.dispose();
        this.meter.dispose();
    }
}
