import type { NoteEvent } from './types';
import { inputManager } from './input-manager';

/**
 * QWERTY keyboard → MIDI note mapping.
 * Bottom row = white keys starting at C4 (60).
 * Top row = black keys (sharps).
 */
const KEY_TO_NOTE: Record<string, number> = {
    // White keys (bottom row) — C4 to C5
    a: 60, // C4
    s: 62, // D4
    d: 64, // E4
    f: 65, // F4
    g: 67, // G4
    h: 69, // A4
    j: 71, // B4
    k: 72, // C5
    l: 74, // D5

    // Black keys (top row)
    w: 61, // C#4
    e: 63, // D#4
    t: 66, // F#4
    y: 68, // G#4
    u: 70, // A#4
    o: 73, // C#5
};

/** Convert MIDI note number to frequency */
function midiToFrequency(note: number): number {
    return 440 * Math.pow(2, (note - 69) / 12);
}

const activeKeys = new Set<string>();

function handleKeyDown(e: KeyboardEvent): void {
    // Ignore repeats, modifier combos, and input fields
    if (e.repeat) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

    const note = KEY_TO_NOTE[e.key.toLowerCase()];
    if (note === undefined) return;

    const key = e.key.toLowerCase();
    if (activeKeys.has(key)) return;
    activeKeys.add(key);

    const event: NoteEvent = {
        type: 'noteOn',
        note,
        frequency: midiToFrequency(note),
        velocity: 100,
        source: 'keyboard',
    };
    inputManager.emit(event);
}

function handleKeyUp(e: KeyboardEvent): void {
    const key = e.key.toLowerCase();
    const note = KEY_TO_NOTE[key];
    if (note === undefined) return;

    activeKeys.delete(key);

    const event: NoteEvent = {
        type: 'noteOff',
        note,
        frequency: midiToFrequency(note),
        velocity: 0,
        source: 'keyboard',
    };
    inputManager.emit(event);
}

let attached = false;

export function attachKeyboardInput(): () => void {
    if (attached) return () => {};
    attached = true;

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        activeKeys.clear();
        attached = false;
    };
}
