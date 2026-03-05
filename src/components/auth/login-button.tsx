'use client';

import { useAuth } from '@/hooks/use-auth';

export function LoginButton() {
    const { user, loading, signIn, signOut } = useAuth();

    if (loading) return null;

    if (!user) {
        return (
            <button
                onClick={() => signIn()}
                className="px-3 py-1 text-xs font-mono border border-border text-text-dim hover:text-neon-cyan hover:border-neon-cyan transition-all"
            >
                Sign in with Google
            </button>
        );
    }

    const name =
        user.user_metadata?.name ??
        user.user_metadata?.full_name ??
        user.email?.split('@')[0] ??
        'User';
    const avatar = user.user_metadata?.avatar_url as string | undefined;

    return (
        <div className="flex items-center gap-2">
            {avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={avatar}
                    alt={name}
                    className="w-6 h-6 rounded-full"
                />
            )}
            <span className="text-xs text-text-secondary font-mono">{name}</span>
            <button
                onClick={() => signOut()}
                className="px-2 py-0.5 text-[10px] font-mono border border-border text-text-dim hover:text-red-400 hover:border-red-400 transition-all"
            >
                logout
            </button>
        </div>
    );
}
