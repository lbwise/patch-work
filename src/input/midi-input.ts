import { WebMidi, type Input } from 'webmidi';
import type { NoteEvent } from './types';
import { inputManager } from './input-manager';

let enabled = false;
let currentInput: Input | null = null;

export type MidiStatus = 'disconnected' | 'connected' | 'error';
type StatusCallback = (status: MidiStatus, deviceName?: string) => void;

let statusCallback: StatusCallback | null = null;

export function onMidiStatusChange(cb: StatusCallback): void {
    statusCallback = cb;
}

function midiToFrequency(note: number): number {
    return 440 * Math.pow(2, (note - 69) / 12);
}

function bindInput(input: Input): void {
    currentInput = input;

    input.addListener('noteon', (e) => {
        const event: NoteEvent = {
            type: 'noteOn',
            note: e.note.number,
            frequency: midiToFrequency(e.note.number),
            velocity: Math.round((e.note.attack ?? 0.5) * 127),
            source: 'midi',
        };
        inputManager.emit(event);
    });

    input.addListener('noteoff', (e) => {
        const event: NoteEvent = {
            type: 'noteOff',
            note: e.note.number,
            frequency: midiToFrequency(e.note.number),
            velocity: 0,
            source: 'midi',
        };
        inputManager.emit(event);
    });

    statusCallback?.('connected', input.name);
}

export async function enableMidi(): Promise<void> {
    if (enabled) return;

    try {
        await WebMidi.enable();
        enabled = true;

        // Bind first available input
        if (WebMidi.inputs.length > 0) {
            bindInput(WebMidi.inputs[0]);
        } else {
            statusCallback?.('disconnected');
        }

        // Listen for connections/disconnections
        WebMidi.addListener('connected', (e) => {
            if (e.port.type === 'input' && !currentInput) {
                bindInput(e.port as Input);
            }
        });

        WebMidi.addListener('disconnected', (e) => {
            if (e.port.type === 'input' && currentInput?.id === e.port.id) {
                currentInput = null;
                statusCallback?.('disconnected');

                // Try to bind next available
                if (WebMidi.inputs.length > 0) {
                    bindInput(WebMidi.inputs[0]);
                }
            }
        });
    } catch {
        statusCallback?.('error');
    }
}

export function disableMidi(): void {
    if (!enabled) return;
    try {
        WebMidi.disable();
    } catch {
        // ignore
    }
    enabled = false;
    currentInput = null;
}
