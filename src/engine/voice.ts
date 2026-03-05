import * as Tone from 'tone';
import { WAVEFORM_TYPES, NOISE_TYPES, FILTER_TYPES, LFO_SHAPES, DEFAULT_EFFECTS_ORDER } from './constants';

/**
 * Voice: dual-oscillator + noise synth with LFO routing, filter envelope, and 4 reorderable effects.
 *
 * Signal chain:
 *   osc1 × osc1Gain ─┐
 *   osc2 × osc2Gain  ├─ filter ─ ampEnv ─ tremoloGain ─ [effects in order] ─ outputGain
 *   noise × noiseGain┘
 *
 * LFO routing (only one target active at a time, controlled by lfoTarget):
 *   LFO → lfoFilterGain    → filter.frequency  (filter target)
 *       → lfoOsc1PitchGain → osc1.detune       (osc1 pitch target)
 *       → lfoOsc2PitchGain → osc2.detune       (osc2 pitch target)
 *       → lfoAmpGain       → tremoloGain.gain  (amplitude/tremolo target)
 *
 * filterEnv → filterEnvGain → filter.frequency (always active)
 */
export class Voice {
    // Oscillators (OmniOscillator supports 'pulse' type with pulse width)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private osc1: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private osc2: any;
    private osc1Gain: Tone.Gain;
    private osc2Gain: Tone.Gain;

    // Coarse tune tracking (semitones) — combined with fine detune in cents
    private osc1Tune = 0;
    private osc2Tune = 0;
    private osc1FineTune = 0;
    private osc2FineTune = 0;
    // Unison spread offset added on top of tune+detune (managed by SynthController)
    private unisonOffset = 0;

    // Noise oscillator
    private noise: Tone.Noise;
    private noiseGain: Tone.Gain;

    // Filter
    private filter: Tone.Filter;

    // LFO with multi-target routing
    private lfo: Tone.LFO;
    private lfoFilterGain: Tone.Gain;
    private lfoOsc1PitchGain: Tone.Gain;
    private lfoOsc2PitchGain: Tone.Gain;
    private lfoAmpGain: Tone.Gain;
    private lfoTarget = 0;
    private lfoAmount = 0;

    // Filter envelope
    private filterEnv: Tone.Envelope;
    private filterEnvGain: Tone.Gain;

    // Amp envelope
    private ampEnv: Tone.AmplitudeEnvelope;

    // Tremolo gain (LFO amplitude target connects here)
    private tremoloGain: Tone.Gain;

    // Effects
    private distortion: Tone.Distortion;
    private chorus: Tone.Chorus;
    private delay: Tone.FeedbackDelay;
    private reverb: Tone.Reverb;

    // Output
    private outputGain: Tone.Gain;

    private effectsOrder: string[] = [...DEFAULT_EFFECTS_ORDER];
    private started = false;

    constructor() {
        // ── Oscillators ───────────────────────────────────────────────────────
        this.osc1 = new Tone.OmniOscillator({ type: 'sine', frequency: 440 });
        this.osc2 = new Tone.OmniOscillator({ type: 'sine', frequency: 440 });
        this.osc1Gain = new Tone.Gain(1);
        this.osc2Gain = new Tone.Gain(0);

        // ── Noise ─────────────────────────────────────────────────────────────
        this.noise = new Tone.Noise('white');
        this.noiseGain = new Tone.Gain(0);

        // ── Filter ────────────────────────────────────────────────────────────
        this.filter = new Tone.Filter({
            type: 'lowpass',
            frequency: 5000,
            Q: 1,
        });

        // ── LFO → multi-target routing ────────────────────────────────────────
        this.lfo = new Tone.LFO({ frequency: 1, min: -1, max: 1 });
        this.lfoFilterGain = new Tone.Gain(0);
        this.lfoOsc1PitchGain = new Tone.Gain(0);
        this.lfoOsc2PitchGain = new Tone.Gain(0);
        this.lfoAmpGain = new Tone.Gain(0);

        this.lfo.connect(this.lfoFilterGain);
        this.lfo.connect(this.lfoOsc1PitchGain);
        this.lfo.connect(this.lfoOsc2PitchGain);
        this.lfo.connect(this.lfoAmpGain);

        this.lfoFilterGain.connect(this.filter.frequency);
        this.lfoOsc1PitchGain.connect(this.osc1.detune);
        this.lfoOsc2PitchGain.connect(this.osc2.detune);
        this.lfo.start();

        // ── Filter envelope ───────────────────────────────────────────────────
        this.filterEnv = new Tone.Envelope({
            attack: 0.01,
            decay: 0.3,
            sustain: 0.7,
            release: 0.5,
        });
        this.filterEnvGain = new Tone.Gain(0);
        this.filterEnv.connect(this.filterEnvGain);
        this.filterEnvGain.connect(this.filter.frequency);

        // ── Amp envelope ──────────────────────────────────────────────────────
        this.ampEnv = new Tone.AmplitudeEnvelope({
            attack: 0.01,
            decay: 0.3,
            sustain: 0.7,
            release: 0.5,
        });

        // ── Tremolo gain (LFO amplitude target) ───────────────────────────────
        this.tremoloGain = new Tone.Gain(1);
        this.lfoAmpGain.connect(this.tremoloGain.gain);

        // ── Effects ───────────────────────────────────────────────────────────
        this.distortion = new Tone.Distortion({ distortion: 0, wet: 0 });
        this.chorus = new Tone.Chorus({ wet: 0 });
        this.chorus.start();
        this.delay = new Tone.FeedbackDelay({
            delayTime: 0.25,
            feedback: 0.3,
            wet: 0,
        });
        this.reverb = new Tone.Reverb({ decay: 2, wet: 0 });

        // ── Output ────────────────────────────────────────────────────────────
        this.outputGain = new Tone.Gain(0.7);

        // ── Wire oscillators → filter ─────────────────────────────────────────
        this.osc1.connect(this.osc1Gain);
        this.osc2.connect(this.osc2Gain);
        this.noise.connect(this.noiseGain);
        this.osc1Gain.connect(this.filter);
        this.osc2Gain.connect(this.filter);
        this.noiseGain.connect(this.filter);

        // ── Wire filter → ampEnv → tremoloGain → effects → output ─────────────
        this.filter.connect(this.ampEnv);
        this.ampEnv.connect(this.tremoloGain);
        this.buildEffectsChain(this.effectsOrder);

        // Generate reverb IR
        this.reverb.generate().catch(() => { /* ignore */ });
    }

    // ── Effects chain management ───────────────────────────────────────────────

    private getEffectNode(name: string): Tone.ToneAudioNode {
        switch (name) {
            case 'distortion': return this.distortion;
            case 'chorus': return this.chorus;
            case 'delay': return this.delay;
            case 'reverb': return this.reverb;
            default: throw new Error(`Unknown effect: ${name}`);
        }
    }

    private buildEffectsChain(order: string[]): void {
        // Connect tremoloGain → effects in order → outputGain
        let prev: Tone.ToneAudioNode = this.tremoloGain;
        for (const name of order) {
            const node = this.getEffectNode(name);
            prev.connect(node);
            prev = node;
        }
        prev.connect(this.outputGain);
    }

    setEffectsOrder(order: string[]): void {
        // Disconnect tremoloGain and all effects from their current outputs
        this.tremoloGain.disconnect();
        for (const name of this.effectsOrder) {
            this.getEffectNode(name).disconnect();
        }
        this.effectsOrder = [...order];
        this.buildEffectsChain(this.effectsOrder);
    }

    // ── Public API ─────────────────────────────────────────────────────────────

    connect(destination: Tone.InputNode): this {
        this.outputGain.connect(destination);
        return this;
    }

    private start(): void {
        if (!this.started) {
            this.osc1.start();
            this.osc2.start();
            this.noise.start();
            this.started = true;
        }
    }

    noteOn(frequency: number): void {
        this.start();
        this.osc1.frequency.value = frequency;
        this.osc2.frequency.value = frequency;
        this.ampEnv.triggerAttack();
        this.filterEnv.triggerAttack();
    }

    noteOff(): void {
        this.ampEnv.triggerRelease();
        this.filterEnv.triggerRelease();
    }

    playNote(frequency: number, duration: number): void {
        this.start();
        this.osc1.frequency.value = frequency;
        this.osc2.frequency.value = frequency;
        this.ampEnv.triggerAttackRelease(duration);
        this.filterEnv.triggerAttackRelease(duration);
    }

    // ── OSC 1 setters ──────────────────────────────────────────────────────────

    setOsc1Waveform(index: number): void {
        const type = WAVEFORM_TYPES[Math.round(index)] ?? 'sine';
        this.osc1.type = type;
    }
    setOsc1Tune(semitones: number): void {
        this.osc1Tune = semitones;
        this.osc1.detune.value = this.osc1Tune * 100 + this.osc1FineTune + this.unisonOffset;
    }
    setOsc1Detune(cents: number): void {
        this.osc1FineTune = cents;
        this.osc1.detune.value = this.osc1Tune * 100 + this.osc1FineTune + this.unisonOffset;
    }
    setOsc1PulseWidth(v: number): void {
        if (this.osc1.type === 'pulse') {
            this.osc1.width.value = v;
        }
    }
    setOsc1Gain(v: number): void {
        this.osc1Gain.gain.value = v;
    }

    // ── OSC 2 setters ──────────────────────────────────────────────────────────

    setOsc2Waveform(index: number): void {
        const type = WAVEFORM_TYPES[Math.round(index)] ?? 'sine';
        this.osc2.type = type;
    }
    setOsc2Tune(semitones: number): void {
        this.osc2Tune = semitones;
        this.osc2.detune.value = this.osc2Tune * 100 + this.osc2FineTune + this.unisonOffset;
    }
    setOsc2Detune(cents: number): void {
        this.osc2FineTune = cents;
        this.osc2.detune.value = this.osc2Tune * 100 + this.osc2FineTune + this.unisonOffset;
    }
    /** Called by SynthController to spread voices across pitch (unison) */
    setUnisonOffset(cents: number): void {
        this.unisonOffset = cents;
        this.osc1.detune.value = this.osc1Tune * 100 + this.osc1FineTune + cents;
        this.osc2.detune.value = this.osc2Tune * 100 + this.osc2FineTune + cents;
    }
    setOsc2PulseWidth(v: number): void {
        if (this.osc2.type === 'pulse') {
            this.osc2.width.value = v;
        }
    }
    setOsc2Gain(v: number): void {
        this.osc2Gain.gain.value = v;
    }

    // ── Noise setters ──────────────────────────────────────────────────────────

    setNoiseType(index: number): void {
        const type = NOISE_TYPES[Math.round(index)] ?? 'white';
        this.noise.type = type;
    }
    setNoiseGain(v: number): void {
        this.noiseGain.gain.value = v;
    }

    // ── LFO setters ────────────────────────────────────────────────────────────

    setLfoRate(hz: number): void {
        this.lfo.frequency.value = hz;
    }
    setLfoShape(index: number): void {
        const shape = LFO_SHAPES[Math.round(index)] ?? 'sine';
        this.lfo.type = shape as Tone.ToneOscillatorType;
    }
    setLfoTarget(target: number): void {
        this.lfoTarget = target;
        this.applyLfoRouting();
    }
    setLfoAmount(v: number): void {
        this.lfoAmount = v;
        this.applyLfoRouting();
    }

    private applyLfoRouting(): void {
        // Reset all routing gains
        this.lfoFilterGain.gain.value = 0;
        this.lfoOsc1PitchGain.gain.value = 0;
        this.lfoOsc2PitchGain.gain.value = 0;
        this.lfoAmpGain.gain.value = 0;

        const v = this.lfoAmount;
        switch (this.lfoTarget) {
            case 0: // filter — scale to ±10000 Hz max
                this.lfoFilterGain.gain.value = v * 10000;
                break;
            case 1: // osc1 pitch — scale to ±2400 cents (2 octaves)
                this.lfoOsc1PitchGain.gain.value = v * 2400;
                break;
            case 2: // osc2 pitch
                this.lfoOsc2PitchGain.gain.value = v * 2400;
                break;
            case 3: // both oscs
                this.lfoOsc1PitchGain.gain.value = v * 2400;
                this.lfoOsc2PitchGain.gain.value = v * 2400;
                break;
            case 4: // amplitude tremolo — scale to ±1 gain
                this.lfoAmpGain.gain.value = v;
                break;
        }
    }

    // ── Filter setters ─────────────────────────────────────────────────────────

    setFilterType(index: number): void {
        const type = FILTER_TYPES[Math.round(index)] ?? 'lowpass';
        this.filter.type = type;
    }
    setFilterFrequency(hz: number): void {
        this.filter.frequency.value = hz;
    }
    setFilterResonance(q: number): void {
        this.filter.Q.value = q;
    }
    setFilterEnvAmount(hz: number): void {
        this.filterEnvGain.gain.value = hz;
    }

    // ── Filter envelope setters ────────────────────────────────────────────────

    setFilterEnvAttack(s: number): void { this.filterEnv.attack = s; }
    setFilterEnvDecay(s: number): void { this.filterEnv.decay = s; }
    setFilterEnvSustain(v: number): void { this.filterEnv.sustain = v; }
    setFilterEnvRelease(s: number): void { this.filterEnv.release = s; }

    // ── Amp envelope setters ───────────────────────────────────────────────────

    setAmpEnvAttack(s: number): void { this.ampEnv.attack = s; }
    setAmpEnvDecay(s: number): void { this.ampEnv.decay = s; }
    setAmpEnvSustain(v: number): void { this.ampEnv.sustain = v; }
    setAmpEnvRelease(s: number): void { this.ampEnv.release = s; }

    // ── Effects setters ────────────────────────────────────────────────────────

    setReverbWet(v: number): void { this.reverb.wet.value = v; }
    setDelayWet(v: number): void { this.delay.wet.value = v; }
    setDelayTime(s: number): void { this.delay.delayTime.value = s; }
    setDistortionAmount(v: number): void { this.distortion.distortion = v; }
    setDistortionWet(v: number): void { this.distortion.wet.value = v; }
    setChorusWet(v: number): void { this.chorus.wet.value = v; }

    // ── Output ─────────────────────────────────────────────────────────────────

    setOutputGain(v: number): void { this.outputGain.gain.value = v; }

    dispose(): void {
        this.osc1.dispose();
        this.osc2.dispose();
        this.osc1Gain.dispose();
        this.osc2Gain.dispose();
        this.noise.dispose();
        this.noiseGain.dispose();
        this.lfo.dispose();
        this.lfoFilterGain.dispose();
        this.lfoOsc1PitchGain.dispose();
        this.lfoOsc2PitchGain.dispose();
        this.lfoAmpGain.dispose();
        this.filter.dispose();
        this.filterEnv.dispose();
        this.filterEnvGain.dispose();
        this.ampEnv.dispose();
        this.tremoloGain.dispose();
        this.distortion.dispose();
        this.chorus.dispose();
        this.delay.dispose();
        this.reverb.dispose();
        this.outputGain.dispose();
    }
}
