import type { Patch } from './types';
import type { Voice } from './voice';
import { DEFAULT_EFFECTS_ORDER } from './constants';

/** Create a default patch with all params at their default values */
export function createDefaultPatch(): Patch {
    return {
        osc1: { waveform: 0, tune: 0, detune: 0, pulseWidth: 0.5, gain: 1 },
        osc2: { waveform: 0, tune: 0, detune: 0, pulseWidth: 0.5, gain: 0 },
        noise: { type: 0, gain: 0 },
        lfo: { rate: 1, shape: 0, target: 0, amount: 0 },
        filter: { type: 0, frequency: 5000, resonance: 1, envAmount: 0 },
        filterEnvelope: { attack: 0.01, decay: 0.3, sustain: 0.7, release: 0.5 },
        envelope: { attack: 0.01, decay: 0.3, sustain: 0.7, release: 0.5 },
        reverb: { wet: 0 },
        delay: { wet: 0, time: 0.25 },
        distortion: { amount: 0, wet: 0 },
        chorus: { wet: 0 },
        output: { gain: 0.7, voices: 1, unisonDetune: 0 },
        effectsOrder: [...DEFAULT_EFFECTS_ORDER],
    };
}

/** Deep clone a patch */
export function clonePatch(patch: Patch): Patch {
    return JSON.parse(JSON.stringify(patch));
}

/** Get a param value from a patch by dot-path (e.g. "filter.frequency") */
export function getParamValue(patch: Patch, path: string): number {
    const [group, key] = path.split('.') as [keyof Patch, string];
    return (patch[group] as Record<string, number>)[key];
}

/** Set a param value on a patch by dot-path */
export function setParamValue(
    patch: Patch,
    path: string,
    value: number
): Patch {
    const clone = clonePatch(patch);
    const [group, key] = path.split('.') as [keyof Patch, string];
    (clone[group] as Record<string, number>)[key] = value;
    return clone;
}

/** Apply a full patch to a Voice instance */
export function applyPatchToVoice(patch: Patch, voice: Voice): void {
    voice.setOsc1Waveform(patch.osc1.waveform);
    voice.setOsc1Tune(patch.osc1.tune);
    voice.setOsc1Detune(patch.osc1.detune);
    voice.setOsc1PulseWidth(patch.osc1.pulseWidth);
    voice.setOsc1Gain(patch.osc1.gain);

    voice.setOsc2Waveform(patch.osc2.waveform);
    voice.setOsc2Tune(patch.osc2.tune);
    voice.setOsc2Detune(patch.osc2.detune);
    voice.setOsc2PulseWidth(patch.osc2.pulseWidth);
    voice.setOsc2Gain(patch.osc2.gain);

    voice.setNoiseType(patch.noise.type);
    voice.setNoiseGain(patch.noise.gain);

    voice.setLfoRate(patch.lfo.rate);
    voice.setLfoShape(patch.lfo.shape);
    voice.setLfoTarget(patch.lfo.target);
    voice.setLfoAmount(patch.lfo.amount);

    voice.setFilterType(patch.filter.type);
    voice.setFilterFrequency(patch.filter.frequency);
    voice.setFilterResonance(patch.filter.resonance);
    voice.setFilterEnvAmount(patch.filter.envAmount);

    voice.setFilterEnvAttack(patch.filterEnvelope.attack);
    voice.setFilterEnvDecay(patch.filterEnvelope.decay);
    voice.setFilterEnvSustain(patch.filterEnvelope.sustain);
    voice.setFilterEnvRelease(patch.filterEnvelope.release);

    voice.setAmpEnvAttack(patch.envelope.attack);
    voice.setAmpEnvDecay(patch.envelope.decay);
    voice.setAmpEnvSustain(patch.envelope.sustain);
    voice.setAmpEnvRelease(patch.envelope.release);

    voice.setReverbWet(patch.reverb.wet);
    voice.setDelayWet(patch.delay.wet);
    voice.setDelayTime(patch.delay.time);
    voice.setDistortionAmount(patch.distortion.amount);
    voice.setDistortionWet(patch.distortion.wet);
    voice.setChorusWet(patch.chorus.wet);

    voice.setOutputGain(patch.output.gain);
    voice.setEffectsOrder(patch.effectsOrder);
}

/** Apply a single param update to a Voice by dot-path */
export function applyParamToVoice(
    voice: Voice,
    path: string,
    value: number
): void {
    switch (path) {
        case 'osc1.waveform':     voice.setOsc1Waveform(value); break;
        case 'osc1.tune':         voice.setOsc1Tune(value); break;
        case 'osc1.detune':       voice.setOsc1Detune(value); break;
        case 'osc1.pulseWidth':   voice.setOsc1PulseWidth(value); break;
        case 'osc1.gain':         voice.setOsc1Gain(value); break;

        case 'osc2.waveform':     voice.setOsc2Waveform(value); break;
        case 'osc2.tune':         voice.setOsc2Tune(value); break;
        case 'osc2.detune':       voice.setOsc2Detune(value); break;
        case 'osc2.pulseWidth':   voice.setOsc2PulseWidth(value); break;
        case 'osc2.gain':         voice.setOsc2Gain(value); break;

        case 'noise.type':        voice.setNoiseType(value); break;
        case 'noise.gain':        voice.setNoiseGain(value); break;

        case 'lfo.rate':          voice.setLfoRate(value); break;
        case 'lfo.shape':         voice.setLfoShape(value); break;
        case 'lfo.target':        voice.setLfoTarget(value); break;
        case 'lfo.amount':        voice.setLfoAmount(value); break;

        case 'filter.type':       voice.setFilterType(value); break;
        case 'filter.frequency':  voice.setFilterFrequency(value); break;
        case 'filter.resonance':  voice.setFilterResonance(value); break;
        case 'filter.envAmount':  voice.setFilterEnvAmount(value); break;

        case 'filterEnvelope.attack':   voice.setFilterEnvAttack(value); break;
        case 'filterEnvelope.decay':    voice.setFilterEnvDecay(value); break;
        case 'filterEnvelope.sustain':  voice.setFilterEnvSustain(value); break;
        case 'filterEnvelope.release':  voice.setFilterEnvRelease(value); break;

        case 'envelope.attack':   voice.setAmpEnvAttack(value); break;
        case 'envelope.decay':    voice.setAmpEnvDecay(value); break;
        case 'envelope.sustain':  voice.setAmpEnvSustain(value); break;
        case 'envelope.release':  voice.setAmpEnvRelease(value); break;

        case 'reverb.wet':        voice.setReverbWet(value); break;
        case 'delay.wet':         voice.setDelayWet(value); break;
        case 'delay.time':        voice.setDelayTime(value); break;
        case 'distortion.amount': voice.setDistortionAmount(value); break;
        case 'distortion.wet':    voice.setDistortionWet(value); break;
        case 'chorus.wet':        voice.setChorusWet(value); break;

        case 'output.gain':       voice.setOutputGain(value); break;
    }
}
