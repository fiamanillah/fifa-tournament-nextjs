import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-sans-var',
});

export const metadata: Metadata = {
    title: 'FIFA 26 TMS — Tournament Management System',
    description:
        'The ultimate FIFA 26 tournament platform. Create brackets, manage teams, track stats, and climb the global leaderboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} font-sans antialiased`}>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
