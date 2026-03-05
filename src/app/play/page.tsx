'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { SynthPanel } from '@/components/synth/synth-panel';
import { ScoreDisplay } from '@/components/scoring/score-display';
import { ParamBreakdown } from '@/components/scoring/param-breakdown';
import { Button } from '@/components/ui/button';
import { GlowText } from '@/components/ui/glow-text';
import { useSynth } from '@/hooks/use-synth';
import { usePatch } from '@/hooks/use-patch';
import { useChallenge } from '@/hooks/use-challenge';
import { useInput } from '@/hooks/use-input';
import { useDifficulty } from '@/hooks/use-difficulty';
import { useGameStore } from '@/lib/stores/game-store';
import type { NoteEvent } from '@/input/types';

const PREVIEW_NOTE = 440;
const PREVIEW_DURATION = 0.8;

export default function PlayPage() {
    const { difficulty, setDifficulty, activeParams, activeParamPaths } =
        useDifficulty();
    const addRound = useGameStore((s) => s.addRound);

    const targetSynth = useSynth();
    const userSynth = useSynth();

    const { patch: userPatch, updateParam: updateUserPatchParam, updateEffectsOrder } = usePatch();

    const challenge = useChallenge(activeParams, difficulty);

    // Shift key toggles viewing target patch
    const [viewMode, setViewMode] = useState<'user' | 'target'>('user');

    // Active notes for piano keyboard
    const [activeNotes, setActiveNotes] = useState<Set<number>>(new Set());

    // Track Shift key
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Shift') setViewMode('target');
        };
        const onKeyUp = (e: KeyboardEvent) => {
            if (e.key === 'Shift') setViewMode('user');
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
        };
    }, []);

    // MIDI/keyboard input → always user synth; track active notes
    const { midiStatus, midiDevice } = useInput(
        useCallback(
            (event: NoteEvent) => {
                const midi = Math.round(69 + 12 * Math.log2(event.frequency / 440));
                if (event.type === 'noteOn') {
                    userSynth.noteOn(event.frequency);
                    setActiveNotes((prev) => {
                        const next = new Set(prev);
                        next.add(midi);
                        return next;
                    });
                } else {
                    userSynth.noteOff(event.frequency);
                    setActiveNotes((prev) => {
                        const next = new Set(prev);
                        next.delete(midi);
                        return next;
                    });
                }
            },
            [userSynth]
        )
    );

    // Sync target patch to target synth
    useEffect(() => {
        if (challenge.phase === 'listening' || challenge.phase === 'tweaking') {
            targetSynth.applyPatch(challenge.targetPatch);
        }
    }, [challenge.phase, challenge.targetPatch, targetSynth]);

    // Sync user patch to user synth
    useEffect(() => {
        userSynth.applyPatch(userPatch);
    }, [userPatch, userSynth]);

    const handleParamChange = useCallback(
        (path: string, value: number) => {
            updateUserPatchParam(path, value);
            userSynth.updateParam(path, value);
        },
        [updateUserPatchParam, userSynth]
    );

    const handleEffectsOrderChange = useCallback(
        (order: string[]) => {
            updateEffectsOrder(order);
            userSynth.setEffectsOrder(order);
        },
        [updateEffectsOrder, userSynth]
    );

    const handlePlayTarget = useCallback(() => {
        targetSynth.playNote(PREVIEW_NOTE, PREVIEW_DURATION);
    }, [targetSynth]);

    const handleSubmit = useCallback(() => {
        challenge.updateUserPatch(userPatch);
        challenge.submit();
    }, [challenge, userPatch]);

    useEffect(() => {});

    useEffect(() => {
        if (challenge.phase === 'scored' && challenge.score) {
            addRound(challenge.score);
        }
        window.addEventListener('keydown', (e) =>
            e.key == 'enter' ? challenge.startNewRound() : null
        );
        return () => {
            window.removeEventListener('keydown', (e) =>
                e.key == 'enter' ? challenge.startNewRound() : null
            );
        };
    }, [challenge.phase, challenge.score, addRound]);

    // Determine what to show in the synth panel
    const displayPatch =
        viewMode === 'target' ? challenge.targetPatch : userPatch;
    const synthDisabled = viewMode === 'target';

    const canSubmit =
        challenge.phase === 'listening' || challenge.phase === 'tweaking';

    return (
        <AppShell
            header={
                <Header
                    difficulty={difficulty}
                    onDifficultyChange={setDifficulty}
                    roundNumber={challenge.roundNumber}
                />
            }
            footer={<Footer midiStatus={midiStatus} midiDevice={midiDevice} />}
        >
            {challenge.phase === 'idle' ? (
                <div className="flex flex-col items-center justify-center gap-6 h-full">
                    <GlowText color="cyan" className="text-2xl font-bold">
                        Ready to play?
                    </GlowText>
                    <p className="text-text-secondary text-sm text-center max-w-md">
                        A random synth patch will be generated. Listen to it,
                        then try to recreate it by adjusting the controls.
                        You&apos;ll be scored on accuracy.
                    </p>
                    <Button
                        onClick={challenge.startNewRound}
                        className="text-lg px-8 py-3"
                    >
                        [ New Round ]
                    </Button>
                </div>
            ) : (
                <div className="flex gap-2 h-full">
                    {/* Main synth panel */}
                    <div className="flex-1 min-w-0 h-full">
                        <SynthPanel
                            patch={displayPatch}
                            activeParamPaths={activeParamPaths}
                            onParamChange={handleParamChange}
                            onEffectsOrderChange={handleEffectsOrderChange}
                            disabled={synthDisabled}
                            activeNotes={activeNotes}
                            getLevel={userSynth.getLevel}
                        />
                    </div>

                    {/* Right sidebar */}
                    <div className="w-40 flex-shrink-0 flex flex-col gap-2 border-l border-border pl-3 overflow-hidden">
                        {/* View mode indicator */}
                        <div className="flex flex-col gap-0.5">
                            <div className="text-[9px] text-text-dim uppercase tracking-widest">
                                View
                            </div>
                            <div
                                className={
                                    viewMode === 'target'
                                        ? 'text-[11px] text-neon-magenta font-mono'
                                        : 'text-[11px] text-neon-cyan font-mono'
                                }
                            >
                                {viewMode === 'target' ? '[ TARGET ]' : '[ YOUR PATCH ]'}
                            </div>
                            <div className="text-[9px] text-text-dim">
                                Hold Shift = target
                            </div>
                        </div>

                        <Button onClick={handlePlayTarget} className="w-full text-xs py-1">
                            ▶ Play Sample
                        </Button>

                        {canSubmit && (
                            <Button onClick={handleSubmit} className="w-full text-xs py-1">
                                [ Submit ]
                            </Button>
                        )}

                        {challenge.phase === 'scored' && (
                            <Button onClick={challenge.startNewRound} className="w-full text-xs py-1">
                                [ New Round ]
                            </Button>
                        )}

                        {/* Score display — scrollable */}
                        {challenge.phase === 'scored' && challenge.score && (
                            <div className="flex flex-col gap-2 flex-1 overflow-y-auto min-h-0">
                                <ScoreDisplay score={challenge.score} />
                                <ParamBreakdown params={challenge.score.params} />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AppShell>
    );
}
