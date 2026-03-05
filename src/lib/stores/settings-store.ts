import { create } from 'zustand';

interface SettingsState {
    volume: number;
    midiDeviceId: string | null;
    setVolume: (v: number) => void;
    setMidiDevice: (id: string | null) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
    volume: 0.7,
    midiDeviceId: null,
    setVolume: (volume) => set({ volume }),
    setMidiDevice: (midiDeviceId) => set({ midiDeviceId }),
}));
