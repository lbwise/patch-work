export { SynthController } from './synth-controller';
export { Voice } from './voice';
export {
    createDefaultPatch,
    clonePatch,
    getParamValue,
    setParamValue,
    applyPatchToVoice,
    applyParamToVoice,
} from './patch';
export { generateRandomPatch } from './patch-generator';
export {
    PARAM_REGISTRY,
    WAVEFORM_TYPES,
    getParamsForDifficulty,
} from './constants';
export type {
    Patch,
    ParamDescriptor,
    WaveformType,
    ParamScale,
    DifficultyTier,
    SynthModule,
} from './types';
