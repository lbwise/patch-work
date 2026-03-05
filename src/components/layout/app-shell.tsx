import type { ReactNode } from 'react';

interface AppShellProps {
    header: ReactNode;
    footer: ReactNode;
    children: ReactNode;
}

export function AppShell({ header, footer, children }: AppShellProps) {
    return (
        <div className="h-screen flex flex-col bg-bg overflow-hidden">
            <header className="flex-shrink-0 border-b border-border px-4 py-2">
                {header}
            </header>
            <main className="flex-1 h-0 p-2 overflow-hidden">{children}</main>
            <footer className="flex-shrink-0 border-t border-border px-4 py-1">
                {footer}
            </footer>
        </div>
    );
}
