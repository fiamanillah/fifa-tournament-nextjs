import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { Plus, Trophy, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-500/10 text-slate-500',
    REGISTRATION: 'bg-blue-500/10 text-blue-500',
    LIVE: 'bg-emerald-500/10 text-emerald-500',
    COMPLETED: 'bg-violet-500/10 text-violet-500',
};

export default async function TournamentsPage() {
    const tournaments = await prisma.tournament.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            _count: { select: { participants: true, matches: true } },
            createdBy: { select: { gamertag: true } },
        },
    });

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Tournaments</h1>
                    <p className="text-muted-foreground mt-1">
                        Browse and manage FIFA competitions
                    </p>
                </div>
                <Button asChild>
                    <Link href="/dashboard/tournaments/new">
                        <Plus className="w-4 h-4 mr-2" />
                        Create
                    </Link>
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
                {tournaments.map(t => (
                    <Link key={t.id} href={`/tournaments/${t.id}`} className="block group">
                        <Card className="h-full border-border/50 transition-all duration-300 group-hover:border-primary/30 group-hover:shadow-lg group-hover:shadow-primary/5">
                            <CardContent className="p-5">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2.5 bg-primary/10 rounded-xl group-hover:bg-primary/15 transition">
                                        <Trophy className="w-5 h-5 text-primary" />
                                    </div>
                                    <span
                                        className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${statusColors[t.status] ?? ''}`}
                                    >
                                        {t.status}
                                    </span>
                                </div>

                                <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">
                                    {t.name}
                                </h3>
                                <p className="text-xs text-muted-foreground mb-4">
                                    {t.type.replace(/_/g, ' ')}
                                </p>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                        <Users className="w-3 h-3" />
                                        {t._count.participants}/{t.maxPlayers}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {t.createdAt.toLocaleDateString()}
                                    </span>
                                </div>

                                {t.createdBy && (
                                    <p className="text-[10px] text-muted-foreground mt-2">
                                        by {t.createdBy.gamertag}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            {tournaments.length === 0 && (
                <Card className="border-dashed border-border/50">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <Trophy className="w-12 h-12 text-muted-foreground/30 mb-4" />
                        <h3 className="font-semibold mb-1">No tournaments yet</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Create your first tournament to get started
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/tournaments/new">
                                <Plus className="w-4 h-4 mr-2" />
                                Create Tournament
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
