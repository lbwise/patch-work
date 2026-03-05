import { Led } from '@/components/ui/led';
import type { MidiStatus } from '@/input/midi-input';

interface MidiStatusProps {
    status: MidiStatus;
    deviceName?: string;
}

export function MidiStatusIndicator({ status, deviceName }: MidiStatusProps) {
    return (
        <div className="flex items-center gap-1.5 text-xs">
            <Led
                color={status === 'connected' ? 'green' : 'red'}
                active={status !== 'disconnected'}
            />
            <span className="text-text-dim">
                {status === 'connected'
                    ? (deviceName ?? 'MIDI Connected')
                    : 'No MIDI'}
            </span>
        </div>
    );
}
