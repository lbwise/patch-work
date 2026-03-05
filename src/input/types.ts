export type InputSource = 'midi' | 'keyboard';

export interface NoteEvent {
    type: 'noteOn' | 'noteOff';
    /** MIDI note number (0–127) */
    note: number;
    /** Frequency in Hz */
    frequency: number;
    /** Velocity (0–127), 0 for noteOff */
    velocity: number;
    /** Where this event came from */
    source: InputSource;
}

export type NoteEventListener = (event: NoteEvent) => void;
