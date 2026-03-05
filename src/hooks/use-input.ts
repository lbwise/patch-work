'use client';

import { useEffect, useRef } from 'react';
import { inputManager } from '@/input/input-manager';
import { attachKeyboardInput } from '@/input/keyboard-input';
import {
    enableMidi,
    onMidiStatusChange,
    type MidiStatus,
} from '@/input/midi-input';
import type { NoteEvent } from '@/input/types';
import { useState } from 'react';

/**
 * Subscribe to the unified input stream (MIDI + keyboard).
 * Returns MIDI connection status.
 */
export function useInput(onNote: (event: NoteEvent) => void) {
    const [midiStatus, setMidiStatus] = useState<MidiStatus>('disconnected');
    const [midiDevice, setMidiDevice] = useState<string | undefined>();
    const callbackRef = useRef(onNote);
    callbackRef.current = onNote;

    useEffect(() => {
        // Subscribe to note events
        const unsubscribe = inputManager.subscribe((event) => {
            callbackRef.current(event);
        });

        // Attach keyboard
        const detachKeyboard = attachKeyboardInput();

        // Start MIDI
        onMidiStatusChange((status, device) => {
            setMidiStatus(status);
            setMidiDevice(device);
        });
        enableMidi();

        return () => {
            unsubscribe();
            detachKeyboard();
        };
    }, []);

    return { midiStatus, midiDevice };
}
