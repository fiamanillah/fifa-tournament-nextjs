import { prisma } from '@/lib/prisma';
import { MatchStatus } from '@prisma/client';

export const matchService = {
    getMatch: async (id: string) => {
        return await prisma.match.findUnique({
            where: { id },
            include: {
                homeTeam: { include: { members: { include: { user: true } } } },
                awayTeam: { include: { members: { include: { user: true } } } },
                winner: true,
                stats: { include: { user: true } },
            },
        });
    },

    getMatchesByTournament: async (tournamentId: string) => {
        return await prisma.match.findMany({
            where: { tournamentId },
            include: {
                homeTeam: true,
                awayTeam: true,
                winner: true,
            },
            orderBy: [{ round: 'asc' }, { matchNumber: 'asc' }],
        });
    },

    reportScore: async (
        matchId: string,
        homeScore: number,
        awayScore: number,
        reportedByTeamId: string,
        evidenceUrl?: string
    ) => {
        const match = await prisma.match.findUnique({ where: { id: matchId } });
        if (!match) throw new Error('Match not found');
        if (match.status === 'COMPLETED') throw new Error('Match already completed');

        // If the match already has scores from the other side, check for dispute
        if (match.status === 'PLAYED') {
            // Scores already reported — check if they conflict
            if (match.homeScore !== homeScore || match.awayScore !== awayScore) {
                return await prisma.match.update({
                    where: { id: matchId },
                    data: { status: MatchStatus.DISPUTED },
                });
            }
            // Scores match — confirm and complete
            return await matchService.completeMatch(matchId, homeScore, awayScore);
        }

        // First time reporting
        return await prisma.match.update({
            where: { id: matchId },
            data: {
                homeScore,
                awayScore,
                evidenceUrl,
                status: MatchStatus.PLAYED,
                playedAt: new Date(),
            },
        });
    },

    completeMatch: async (matchId: string, homeScore: number, awayScore: number) => {
        const match = await prisma.match.findUnique({ where: { id: matchId } });
        if (!match) throw new Error('Match not found');

        // Determine winner
        const winnerId = homeScore > awayScore ? match.homeTeamId : match.awayTeamId;

        const updated = await prisma.match.update({
            where: { id: matchId },
            data: {
                homeScore,
                awayScore,
                winnerId,
                status: MatchStatus.COMPLETED,
                playedAt: new Date(),
            },
        });

        // Advance winner to next match
        if (winnerId && match.nextMatchId) {
            const nextMatch = await prisma.match.findUnique({
                where: { id: match.nextMatchId },
            });
            if (nextMatch) {
                const updateData = nextMatch.homeTeamId
                    ? { awayTeamId: winnerId }
                    : { homeTeamId: winnerId };
                await prisma.match.update({ where: { id: nextMatch.id }, data: updateData });
            }
        }

        return updated;
    },

    disputeMatch: async (matchId: string) => {
        return await prisma.match.update({
            where: { id: matchId },
            data: { status: MatchStatus.DISPUTED },
        });
    },

    resolveDispute: async (matchId: string, homeScore: number, awayScore: number) => {
        return await matchService.completeMatch(matchId, homeScore, awayScore);
    },

    updateStats: async (
        matchId: string,
        stats: {
            userId: string;
            goals: number;
            assists: number;
            yellowCards: number;
            redCards: number;
            manOfTheMatch: boolean;
        }[]
    ) => {
        return await prisma.$transaction(
            stats.map(stat =>
                prisma.matchStat.upsert({
                    where: { matchId_userId: { matchId, userId: stat.userId } },
                    create: {
                        matchId,
                        userId: stat.userId,
                        goals: stat.goals,
                        assists: stat.assists,
                        yellowCards: stat.yellowCards,
                        redCards: stat.redCards,
                        manOfTheMatch: stat.manOfTheMatch,
                    },
                    update: {
                        goals: stat.goals,
                        assists: stat.assists,
                        yellowCards: stat.yellowCards,
                        redCards: stat.redCards,
                        manOfTheMatch: stat.manOfTheMatch,
                    },
                })
            )
        );
    },
};
