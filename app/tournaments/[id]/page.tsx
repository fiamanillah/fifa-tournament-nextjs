import { tournamentService } from '@/server/services/tournament-service';
import { notFound } from 'next/navigation';
import { auth } from '@/auth';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Users, Calendar, FileText, Swords } from 'lucide-react';
import { TournamentActions } from '@/components/tournaments/tournament-actions';

const statusColors: Record<string, string> = {
    DRAFT: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    REGISTRATION: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    LIVE: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    COMPLETED: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
};

export default async function TournamentDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const tournament = await tournamentService.getTournament(id);
    if (!tournament) return notFound();

    const session = await auth();
    const isAdmin = session?.user?.role === 'ADMIN';
    const isCreator = session?.user?.id === tournament.createdById;

    const liveMatches = tournament.matches.filter(
        m => m.status === 'SCHEDULED' || m.status === 'PLAYED'
    );
    const completedMatches = tournament.matches.filter(m => m.status === 'COMPLETED');

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2.5 bg-primary/10 rounded-xl">
                            <Trophy className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{tournament.name}</h1>
                            <p className="text-sm text-muted-foreground">
                                {tournament.type.replace(/_/g, ' ')} · Created{' '}
                                {tournament.createdAt.toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>
                <Badge
                    className={`text-xs px-3 py-1 ${statusColors[tournament.status] ?? ''}`}
                    variant="outline"
                >
                    {tournament.status}
                </Badge>
            </div>

            {/* Description */}
            {tournament.description && (
                <Card className="border-border/50">
                    <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground">{tournament.description}</p>
                    </CardContent>
                </Card>
            )}

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                        <Users className="w-4 h-4 mx-auto mb-1 text-primary" />
                        <p className="text-2xl font-bold">{tournament.participants.length}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">
                            of {tournament.maxPlayers} teams
                        </p>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                        <Swords className="w-4 h-4 mx-auto mb-1 text-orange-500" />
                        <p className="text-2xl font-bold">{tournament.matches.length}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Matches</p>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                        <Trophy className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
                        <p className="text-2xl font-bold">{completedMatches.length}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Completed</p>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                        <Calendar className="w-4 h-4 mx-auto mb-1 text-violet-500" />
                        <p className="text-2xl font-bold">{liveMatches.length}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Pending</p>
                    </CardContent>
                </Card>
            </div>

            {/* Actions */}
            <TournamentActions
                tournamentId={tournament.id}
                status={tournament.status}
                isAdmin={isAdmin || isCreator}
                participantCount={tournament.participants.length}
                hasMatches={tournament.matches.length > 0}
            />

            {/* Participants */}
            <div>
                <h2 className="text-lg font-semibold mb-3">Participants</h2>
                {tournament.participants.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 stagger-children">
                        {tournament.participants.map((p, idx) => (
                            <Card key={p.id} className="border-border/50">
                                <CardContent className="flex items-center gap-3 p-3">
                                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                                        {p.seed ?? idx + 1}
                                    </span>
                                    <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center font-bold text-sm">
                                        {p.team.name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm truncate">
                                            {p.team.name}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                            {p.team.members.length} member
                                            {p.team.members.length !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">No participants registered yet.</p>
                )}
            </div>

            {/* Rules */}
            {tournament.rules && (
                <div>
                    <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Rules
                    </h2>
                    <Card className="border-border/50">
                        <CardContent className="p-4">
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {tournament.rules}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}
