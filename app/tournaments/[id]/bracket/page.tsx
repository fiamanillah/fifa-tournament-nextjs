import { tournamentService } from '@/server/services/tournament-service';
import { BracketView } from '@/components/tournaments/bracket-view';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { TournamentActions } from '@/components/tournaments/tournament-actions';
import { auth } from '@/auth';

export default async function TournamentBracketPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const tournament = await tournamentService.getTournament(id);
    if (!tournament) return notFound();

    const session = await auth();
    const isAdmin = session?.user?.role === 'ADMIN' || session?.user?.id === tournament.createdById;

    return (
        <div className="h-full flex flex-col p-4 md:p-6 lg:p-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={`/tournaments/${id}`}>
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">{tournament.name}</h1>
                            <Badge variant="outline" className="text-[10px]">
                                {tournament.status}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {tournament.type.replace(/_/g, ' ').toLowerCase()} bracket
                        </p>
                    </div>
                </div>

                <TournamentActions
                    tournamentId={tournament.id}
                    status={tournament.status}
                    isAdmin={isAdmin}
                    participantCount={tournament.participants.length}
                    hasMatches={tournament.matches.length > 0}
                />
            </div>

            {/* Bracket */}
            <div className="flex-1 overflow-auto rounded-xl border border-border/50 bg-card/50">
                {tournament.matches.length > 0 ? (
                    <BracketView matches={tournament.matches} />
                ) : (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-muted-foreground gap-4">
                        <Trophy className="w-16 h-16 text-muted-foreground/20" />
                        <div className="text-center">
                            <p className="font-medium mb-1">Bracket not generated yet</p>
                            <p className="text-sm">
                                {tournament.participants.length < 2
                                    ? 'Need at least 2 participants to generate a bracket'
                                    : 'Click "Generate Bracket" to create the tournament tree'}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
