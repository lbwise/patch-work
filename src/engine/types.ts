/** Supported oscillator waveform types (index → WAVEFORM_TYPES[i]) */
export type WaveformType = 'sine' | 'square' | 'sawtooth' | 'triangle' | 'pulse';

/** Noise oscillator types */
export type NoiseType = 'white' | 'pink' | 'brown';

/** Filter modes */
export type FilterType = 'lowpass' | 'highpass' | 'bandpass' | 'notch';

/** LFO waveform shapes */
export type LfoShape = 'sine' | 'triangle' | 'square' | 'sawtooth';

/** LFO modulation targets */
export type LfoTarget = 'filter' | 'osc1' | 'osc2' | 'both' | 'amplitude';

/** How a parameter scales (affects randomization and scoring) */
export type ParamScale = 'linear' | 'logarithmic' | 'discrete';

/** Difficulty tiers — controls which params are interactive at each level */
export type DifficultyTier = 1 | 2 | 3;

/** A single parameter descriptor — the registry's unit of truth */
export interface ParamDescriptor {
    /** Unique dot-path identifier, e.g. "filter.frequency" */
    path: string;
    /** Human-readable label for UI */
    label: string;
    /** Grouping for UI panels */
    group:
        | 'osc1'
        | 'osc2'
        | 'noise'
        | 'lfo'
        | 'filter'
        | 'filterEnvelope'
        | 'envelope'
        | 'reverb'
        | 'delay'
        | 'distortion'
        | 'chorus'
        | 'output';
    /** Minimum value (ignored for discrete) */
    min: number;
    /** Maximum value (ignored for discrete) */
    max: number;
    /** Default value */
    default: number;
    /** Step size for UI (0 = continuous) */
    step: number;
    /** Scale type for interpolation and scoring */
    scale: ParamScale;
    /** Unit label for display */
    unit: string;
    /** Scoring weight (0–1). Higher = more important. */
    weight: number;
    /** Which difficulty tier this param appears in (1 = easiest) */
    tier: DifficultyTier;
    /** For discrete params: the valid options */
    discreteOptions?: readonly string[];
}

/**
 * A Patch is a plain serializable object holding all synth parameter values.
 * Keyed by ParamDescriptor.path dot-paths (except effectsOrder).
 */
export interface Patch {
    osc1: {
        waveform: number;    // index into WAVEFORM_TYPES (0=sine..4=pulse)
        tune: number;        // coarse tune, semitones (-24..24)
        detune: number;      // fine tune, cents (-100..100)
        pulseWidth: number;  // 0..1 (only used when waveform=pulse)
        gain: number;        // 0..1
    };
    osc2: {
        waveform: number;
        tune: number;
        detune: number;
        pulseWidth: number;
        gain: number;
    };
    noise: {
        type: number;  // index into NOISE_TYPES (0=white, 1=pink, 2=brown)
        gain: number;  // 0..1
    };
    lfo: {
        rate: number;    // Hz (0.1..20)
        shape: number;   // index into LFO_SHAPES (0=sine..3=sawtooth)
        target: number;  // index into LFO_TARGETS (0=filter..4=amplitude)
        amount: number;  // 0..1 normalized depth (scaled internally per target)
    };
    filter: {
        type: number;      // index into FILTER_TYPES (0=lp, 1=hp, 2=bp, 3=notch)
        frequency: number; // Hz base cutoff
        resonance: number; // Q
        envAmount: number; // Hz offset from filter envelope
    };
    filterEnvelope: {
        attack: number;
        decay: number;
        sustain: number;
        release: number;
    };
    envelope: {
        attack: number;
        decay: number;
        sustain: number;
        release: number;
    };
    reverb: {
        wet: number; // 0..1
    };
    delay: {
        wet: number;  // 0..1
        time: number; // seconds
    };
    distortion: {
        amount: number; // drive 0..1
        wet: number;    // dry/wet 0..1
    };
    chorus: {
        wet: number; // 0..1
    };
    output: {
        gain: number;         // 0..1
        voices: number;       // 1..4 (unison voices)
        unisonDetune: number; // cents spread across voices (0..50)
    };
    /** Ordered effect names for the audio chain (drag-and-drop reorderable) */
    effectsOrder: string[];
}

/** Interface for audio modules */
export interface SynthModule {
    connect(destination: AudioNode | { input: AudioNode }): void;
    dispose(): void;
}
