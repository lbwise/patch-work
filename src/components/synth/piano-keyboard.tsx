'use client';

import { cn } from '@/lib/utils';

interface PianoKeyboardProps {
    activeNotes?: Set<number>;
}

// C4 = MIDI 60, C5 = MIDI 72 (1 octave, 13 keys)
const START_MIDI = 60;
const END_MIDI = 72;

// Semitone offsets within an octave that are black keys
const BLACK_KEY_OFFSETS = new Set([1, 3, 6, 8, 10]);

interface KeyInfo {
    midi: number;
    isBlack: boolean;
    octaveOffset: number; // semitone within octave (0–11)
}

function buildKeys(): KeyInfo[] {
    const keys: KeyInfo[] = [];
    for (let midi = START_MIDI; midi <= END_MIDI; midi++) {
        const octaveOffset = midi % 12;
        keys.push({
            midi,
            isBlack: BLACK_KEY_OFFSETS.has(octaveOffset),
            octaveOffset,
        });
    }
    return keys;
}

const ALL_KEYS = buildKeys();
const WHITE_KEYS = ALL_KEYS.filter((k) => !k.isBlack);
const WHITE_KEY_COUNT = WHITE_KEYS.length;

// Map each MIDI note to its white-key index (for positioning black keys)
const whiteIndexByMidi = new Map<number, number>();
WHITE_KEYS.forEach((k, i) => whiteIndexByMidi.set(k.midi, i));

// For black key positioning: find the white key just before it
function blackKeyWhiteIndex(midi: number): number {
    // The white key immediately to the left
    for (let m = midi - 1; m >= START_MIDI; m--) {
        if (!BLACK_KEY_OFFSETS.has(m % 12)) {
            return whiteIndexByMidi.get(m) ?? 0;
        }
    }
    return 0;
}

export function PianoKeyboard({ activeNotes }: PianoKeyboardProps) {
    const active = activeNotes ?? new Set<number>();

    const WHITE_W = 100 / WHITE_KEY_COUNT; // percent per white key

    const play = (key: KeyInfo) => {};
    const stop = (_key: KeyInfo) => {};

    return (
        <div
            className="relative w-full select-none"
            style={{ height: 52 }}
        >
            {/* White keys */}
            {WHITE_KEYS.map((key, i) => {
                const isActive = active.has(key.midi);
                return (
                    <div
                        key={key.midi}
                        className={cn(
                            'absolute top-0 bottom-0 border border-border rounded-b',
                            isActive
                                ? 'bg-neon-cyan shadow-[0_0_8px_rgba(0,255,255,0.7)]'
                                : 'bg-bg-elevated hover:bg-border'
                        )}
                        style={{
                            left: `${i * WHITE_W}%`,
                            width: `${WHITE_W}%`,
                        }}
                    />
                );
            })}

            {/* Black keys */}
            {ALL_KEYS.filter((k) => k.isBlack).map((key) => {
                const whiteIdx = blackKeyWhiteIndex(key.midi);
                const isActive = active.has(key.midi);
                return (
                    <div
                        onMouseDown={() => play(key)}
                        onMouseUp={() => stop(key)}
                        key={key.midi}
                        className={cn(
                            'absolute top-0 z-10 rounded-b',
                            isActive
                                ? 'bg-neon-cyan shadow-[0_0_8px_rgba(0,255,255,0.8)]'
                                : 'bg-bg-base border border-border'
                        )}
                        style={{
                            left: `${(whiteIdx + 0.65) * WHITE_W}%`,
                            width: `${WHITE_W * 0.7}%`,
                            height: '60%',
                        }}
                    />
                );
            })}
        </div>
    );
}
