'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import * as Tone from 'tone';

export default function LandingPage() {
    const router = useRouter();
    const [starting, setStarting] = useState(false);

    const handleStart = useCallback(async () => {
        setStarting(true);
        try {
            await Tone.start();
            router.push('/play');
        } catch {
            setStarting(false);
        }
    }, [router]);

    useEffect(() => {
        window.addEventListener('keydown', (e) =>
            e.key == 'enter' ? handleStart : null
        );
        return () => {
            window.removeEventListener('keydown', (e) =>
                e.key == 'enter' ? handleStart : null
            );
        };
    });

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
            <div className="flex flex-col items-center gap-4">
                <h1 className="text-4xl font-bold tracking-tight text-neon-cyan glow-pulse">
                    PatchWork
                </h1>
                <p className="text-text-secondary text-center max-w-md">
                    Listen to a random synth patch. Recreate it by tweaking the
                    knobs.
                    <br />
                    Scored on accuracy + time.
                </p>
            </div>

            <button
                onClick={handleStart}
                disabled={starting}
                className="group relative px-8 py-3 text-lg font-bold text-neon-green border border-neon-green/40 bg-neon-green/5 hover:bg-neon-green/10 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ boxShadow: 'var(--shadow-neon-green)' }}
            >
                {starting ? 'initializing...' : '[ START ]'}
            </button>

            <div className="mt-12 text-text-dim text-xs text-center space-y-1">
                <p>MIDI controller supported &middot; or use QWERTY keys</p>
                <p>phase 1 &mdash; single oscillator + filter + envelope</p>
            </div>
        </main>
    );
}
