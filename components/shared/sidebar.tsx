'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, Users, LayoutDashboard, BarChart3, LogOut, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';

const routes = [
    {
        label: 'Dashboard',
        icon: LayoutDashboard,
        href: '/dashboard',
    },
    {
        label: 'Tournaments',
        icon: Trophy,
        href: '/dashboard/tournaments',
    },
    {
        label: 'Teams',
        icon: Users,
        href: '/dashboard/teams',
    },
    {
        label: 'Leaderboards',
        icon: BarChart3,
        href: '/dashboard/leaderboards',
    },
];

export function Sidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();

    return (
        <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
            {/* Logo */}
            <div className="px-6 py-6">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Trophy className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight">FIFA 26</h1>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                            Tournament System
                        </p>
                    </div>
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1">
                {routes.map(route => {
                    const isActive =
                        pathname === route.href || pathname?.startsWith(route.href + '/');
                    return (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                                isActive
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                            )}
                        >
                            <route.icon className={cn('h-4 w-4', isActive && 'text-primary')} />
                            {route.label}
                        </Link>
                    );
                })}
            </nav>

            {/* User section */}
            <div className="p-4 border-t border-border/50">
                {session?.user && (
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                            {session.user.gamertag?.charAt(0)?.toUpperCase() ?? 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                                {session.user.gamertag ?? session.user.email}
                            </p>
                            <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                                {session.user.role}
                            </Badge>
                        </div>
                    </div>
                )}
                <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-muted-foreground hover:text-destructive"
                    onClick={() => signOut({ callbackUrl: '/' })}
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </Button>
            </div>
        </div>
    );
}

export function MobileSidebar() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)}>
                <Menu className="h-5 w-5" />
            </Button>

            {open && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />
                    <div className="fixed left-0 top-0 bottom-0 w-72 animate-fade-in">
                        <div className="absolute right-2 top-2 z-10">
                            <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        <Sidebar />
                    </div>
                </div>
            )}
        </>
    );
}
