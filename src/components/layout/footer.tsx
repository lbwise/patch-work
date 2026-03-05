import { Led } from '@/components/ui/led';
import type { MidiStatus } from '@/input/midi-input';

interface FooterProps {
    midiStatus: MidiStatus;
    midiDevice?: string;
}

export function Footer({ midiStatus, midiDevice }: FooterProps) {
    return (
        <div className="flex items-center justify-between text-xs text-text-dim">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                    <Led
                        color={midiStatus === 'connected' ? 'green' : 'red'}
                        active={midiStatus !== 'disconnected'}
                    />
                    <span>
                        {midiStatus === 'connected'
                            ? `MIDI: ${midiDevice ?? 'Connected'}`
                            : midiStatus === 'error'
                              ? 'MIDI: Error'
                              : 'MIDI: No device'}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <span>Keys: A-L = notes</span>
                <span className="text-border">|</span>
                <span>W/E/T/Y/U/O = sharps</span>
            </div>
        </div>
    );
}
