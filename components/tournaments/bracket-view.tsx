'use client';

import { Match, Team } from '@prisma/client';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { ReportScoreModal } from '@/components/matches/report-score-modal';

type MatchWithTeams = Match & {
    homeTeam: Team | null;
    awayTeam: Team | null;
    winner: Team | null;
};

interface BracketViewProps {
    matches: MatchWithTeams[];
}

const statusConfig: Record<string, { color: string; label: string }> = {
    SCHEDULED: { color: 'bg-blue-500/10 text-blue-500', label: 'Scheduled' },
    PLAYED: { color: 'bg-amber-500/10 text-amber-500', label: 'Played' },
    DISPUTED: { color: 'bg-red-500/10 text-red-500', label: 'Disputed' },
    COMPLETED: { color: 'bg-emerald-500/10 text-emerald-500', label: 'Completed' },
};

export function BracketView({ matches }: BracketViewProps) {
    const [selectedMatch, setSelectedMatch] = useState<MatchWithTeams | null>(null);

    // Organize matches by round
    const rounds = matches.reduce(
        (acc, match) => {
            const round = match.round;
            if (!acc[round]) acc[round] = [];
            acc[round].push(match);
            return acc;
        },
        {} as Record<number, MatchWithTeams[]>
    );

    const roundNumbers = Object.keys(rounds)
        .map(Number)
        .sort((a, b) => a - b);

    const totalRounds = roundNumbers.length;

    function getRoundLabel(round: number, total: number): string {
        const fromEnd = total - round;
        if (fromEnd === 0) return 'Final';
        if (fromEnd === 1) return 'Semifinals';
        if (fromEnd === 2) return 'Quarterfinals';
        return `Round ${round}`;
    }

    return (
        <div className="flex gap-4 overflow-x-auto p-6 pb-10 min-h-[400px]">
            {selectedMatch && (
                <ReportScoreModal
                    match={selectedMatch}
                    isOpen={!!selectedMatch}
                    onClose={() => setSelectedMatch(null)}
                />
            )}

            {roundNumbers.map(round => (
                <div key={round} className="flex flex-col min-w-[220px] relative">
                    {/* Round label */}
                    <div className="text-center mb-4 sticky top-0 bg-card/80 backdrop-blur-sm z-10 py-1">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            {getRoundLabel(round, totalRounds)}
                        </p>
                    </div>

                    {/* Matches */}
                    <div className="flex flex-col justify-around flex-grow gap-4">
                        {rounds[round].map(match => {
                            const isCompleted = match.status === 'COMPLETED';
                            const homeWon = match.winnerId === match.homeTeamId;
                            const awayWon = match.winnerId === match.awayTeamId;
                            const config = statusConfig[match.status] ?? statusConfig.SCHEDULED;

                            return (
                                <div
                                    key={match.id}
                                    onClick={() => {
                                        if (match.homeTeamId && match.awayTeamId) {
                                            setSelectedMatch(match);
                                        }
                                    }}
                                    className={cn(
                                        'rounded-lg border bg-card overflow-hidden transition-all duration-200',
                                        match.homeTeamId && match.awayTeamId
                                            ? 'cursor-pointer hover:ring-2 hover:ring-primary/50 hover:shadow-lg hover:shadow-primary/5'
                                            : 'opacity-60',
                                        match.status === 'DISPUTED' &&
                                            'border-red-500/30 ring-1 ring-red-500/20'
                                    )}
                                >
                                    {/* Match header */}
                                    <div className="flex items-center justify-between px-3 py-1.5 bg-muted/30 border-b border-border/50">
                                        <span className="text-[10px] text-muted-foreground font-mono">
                                            M{match.matchNumber}
                                        </span>
                                        <span
                                            className={cn(
                                                'text-[10px] px-1.5 py-0.5 rounded-full font-medium',
                                                config.color
                                            )}
                                        >
                                            {config.label}
                                        </span>
                                    </div>

                                    {/* Teams */}
                                    <div>
                                        <div
                                            className={cn(
                                                'flex items-center justify-between px-3 py-2 transition-colors',
                                                isCompleted && homeWon && 'bg-primary/5'
                                            )}
                                        >
                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                                {isCompleted && homeWon && (
                                                    <div className="w-1 h-4 bg-primary rounded-full flex-shrink-0" />
                                                )}
                                                <span
                                                    className={cn(
                                                        'text-sm truncate',
                                                        isCompleted && homeWon
                                                            ? 'font-bold'
                                                            : 'text-muted-foreground',
                                                        !match.homeTeamId && 'italic'
                                                    )}
                                                >
                                                    {match.homeTeam?.name ?? 'TBD'}
                                                </span>
                                            </div>
                                            <span
                                                className={cn(
                                                    'font-mono text-sm ml-2 tabular-nums',
                                                    isCompleted && homeWon
                                                        ? 'font-bold text-primary'
                                                        : 'text-muted-foreground'
                                                )}
                                            >
                                                {match.homeScore ?? '-'}
                                            </span>
                                        </div>

                                        <div className="border-t border-border/30" />

                                        <div
                                            className={cn(
                                                'flex items-center justify-between px-3 py-2 transition-colors',
                                                isCompleted && awayWon && 'bg-primary/5'
                                            )}
                                        >
                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                                {isCompleted && awayWon && (
                                                    <div className="w-1 h-4 bg-primary rounded-full flex-shrink-0" />
                                                )}
                                                <span
                                                    className={cn(
                                                        'text-sm truncate',
                                                        isCompleted && awayWon
                                                            ? 'font-bold'
                                                            : 'text-muted-foreground',
                                                        !match.awayTeamId && 'italic'
                                                    )}
                                                >
                                                    {match.awayTeam?.name ?? 'TBD'}
                                                </span>
                                            </div>
                                            <span
                                                className={cn(
                                                    'font-mono text-sm ml-2 tabular-nums',
                                                    isCompleted && awayWon
                                                        ? 'font-bold text-primary'
                                                        : 'text-muted-foreground'
                                                )}
                                            >
                                                {match.awayScore ?? '-'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}
