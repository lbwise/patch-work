import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'PatchWork — Synth Ear Training',
    description: 'Listen to a synth patch. Recreate it. Get scored.',
    icons: { icon: '/favicon.gif' },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body className="min-h-screen bg-bg font-mono antialiased">
                {children}
                <div className="crt-overlay" />
            </body>
        </html>
    );
}
