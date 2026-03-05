// Auto-generated types placeholder.
// Regenerate with:
//   npx supabase gen types typescript --project-id <ref> > src/lib/supabase/database.types.ts

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export interface Database {
    public: {
        Tables: {
            patches: {
                Row: {
                    id: string;
                    data: Json;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    data: Json;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    data?: Json;
                    created_at?: string;
                };
            };
            challenges: {
                Row: {
                    id: string;
                    patch_id: string;
                    difficulty: 'easy' | 'medium' | 'hard';
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    patch_id: string;
                    difficulty: 'easy' | 'medium' | 'hard';
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    patch_id?: string;
                    difficulty?: 'easy' | 'medium' | 'hard';
                    created_at?: string;
                };
            };
            users: {
                Row: {
                    id: string;
                    username: string | null;
                    rank: number;
                    pfp: string | null;
                    email: string | null;
                    created_at: string;
                };
                Insert: {
                    id: string;
                    username?: string | null;
                    rank?: number;
                    pfp?: string | null;
                    email?: string | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    username?: string | null;
                    rank?: number;
                    pfp?: string | null;
                    email?: string | null;
                    created_at?: string;
                };
            };
            challenge_attempts: {
                Row: {
                    id: string;
                    challenge_id: string;
                    user_id: string;
                    patch_id: string;
                    duration: number | null;
                    score: number | null;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    challenge_id: string;
                    user_id: string;
                    patch_id: string;
                    duration?: number | null;
                    score?: number | null;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    challenge_id?: string;
                    user_id?: string;
                    patch_id?: string;
                    duration?: number | null;
                    score?: number | null;
                    created_at?: string;
                };
            };
        };
        Views: Record<string, never>;
        Functions: Record<string, never>;
        Enums: Record<string, never>;
    };
}
