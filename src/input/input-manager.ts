import type { NoteEvent, NoteEventListener } from './types';

/**
 * InputManager — pub/sub event emitter for note events.
 * Both MIDI and keyboard inputs publish here.
 * Hooks subscribe to receive unified events.
 */
export class InputManager {
    private listeners = new Set<NoteEventListener>();

    subscribe(listener: NoteEventListener): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    emit(event: NoteEvent): void {
        for (const listener of this.listeners) {
            listener(event);
        }
    }

    dispose(): void {
        this.listeners.clear();
    }
}

/** Singleton instance */
export const inputManager = new InputManager();
