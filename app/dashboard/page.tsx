import Link from 'next/link';
import { CopyPlus, Trophy, Users, BarChart3, Swords, AlertTriangle } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function DashboardPage() {
    const session = await auth();

    const [tournaments, teams, disputedMatches, recentMatches] = await Promise.all([
        prisma.tournament.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { _count: { select: { participants: true } } },
        }),
        session?.user?.id
            ? prisma.team.findMany({
                  where: { members: { some: { userId: session.user.id } } },
                  take: 3,
                  include: { _count: { select: { members: true } } },
              })
            : [],
        prisma.match.count({ where: { status: 'DISPUTED' } }),
        prisma.match.findMany({
            where: { status: { in: ['PLAYED', 'COMPLETED'] } },
            take: 5,
            orderBy: { playedAt: 'desc' },
            include: { homeTeam: true, awayTeam: true, tournament: { select: { name: true } } },
        }),
    ]);

    const isAdmin = session?.user?.role === 'ADMIN';

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Welcome back,{' '}
                    <span className="text-primary">{session?.user?.gamertag ?? 'Player'}</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                    {isAdmin
                        ? 'Manage tournaments and resolve disputes'
                        : 'View your upcoming matches and stats'}
                </p>
            </div>

            {/* Stats overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Tournaments
                        </CardTitle>
                        <Trophy className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{tournaments.length}</div>
                    </CardContent>
                </Card>

                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            My Teams
                        </CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{teams.length}</div>
                    </CardContent>
                </Card>

                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Recent Matches
                        </CardTitle>
                        <Swords className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{recentMatches.length}</div>
                    </CardContent>
                </Card>

                {isAdmin && (
                    <Card className="border-destructive/30 bg-destructive/5">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-destructive">
                                Disputes
                            </CardTitle>
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-destructive">
                                {disputedMatches}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Quick actions + Recent */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick actions */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">Quick Actions</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-children">
                        <Link href="/dashboard/tournaments/new">
                            <Card className="group border-dashed border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 cursor-pointer">
                                <CardContent className="flex items-center gap-3 p-4">
                                    <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition">
                                        <CopyPlus className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">Create Tournament</p>
                                        <p className="text-xs text-muted-foreground">
                                            Start a new cup
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                        <Link href="/dashboard/teams">
                            <Card className="group border-dashed border-border/50 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-300 cursor-pointer">
                                <CardContent className="flex items-center gap-3 p-4">
                                    <div className="p-2 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition">
                                        <Users className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">Manage Teams</p>
                                        <p className="text-xs text-muted-foreground">
                                            Roster setup
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                        <Link href="/dashboard/leaderboards">
                            <Card className="group border-dashed border-border/50 hover:border-orange-500/50 hover:bg-orange-500/5 transition-all duration-300 cursor-pointer">
                                <CardContent className="flex items-center gap-3 p-4">
                                    <div className="p-2 bg-orange-500/10 rounded-lg group-hover:bg-orange-500/20 transition">
                                        <BarChart3 className="w-5 h-5 text-orange-500" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">Leaderboards</p>
                                        <p className="text-xs text-muted-foreground">
                                            Global rankings
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    </div>
                </div>

                {/* Recent tournaments */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Recent Tournaments</h2>
                        <Link
                            href="/dashboard/tournaments"
                            className="text-xs text-primary hover:underline"
                        >
                            View all
                        </Link>
                    </div>
                    <div className="space-y-2 stagger-children">
                        {tournaments.map(t => (
                            <Link key={t.id} href={`/tournaments/${t.id}`}>
                                <Card className="hover:bg-accent/50 transition-colors cursor-pointer border-border/50">
                                    <CardContent className="flex items-center justify-between p-3">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 rounded-lg">
                                                <Trophy className="w-4 h-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{t.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {t._count.participants} teams ·{' '}
                                                    {t.type.replace(/_/g, ' ')}
                                                </p>
                                            </div>
                                        </div>
                                        <Badge
                                            variant={
                                                t.status === 'LIVE'
                                                    ? 'default'
                                                    : t.status === 'COMPLETED'
                                                      ? 'secondary'
                                                      : 'outline'
                                            }
                                            className="text-[10px]"
                                        >
                                            {t.status}
                                        </Badge>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                        {tournaments.length === 0 && (
                            <p className="text-sm text-muted-foreground text-center py-8">
                                No tournaments yet. Create one to get started!
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
