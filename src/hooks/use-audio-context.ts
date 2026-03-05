'use client';

import { useState, useCallback } from 'react';
import * as Tone from 'tone';

/**
 * Manages Tone.js audio context initialization.
 * Must be triggered by a user gesture.
 */
export function useAudioContext() {
    const [ready, setReady] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const init = useCallback(async () => {
        try {
            await Tone.start();
            setReady(true);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to start audio');
        }
    }, []);

    return { ready, error, init };
}
