import { prisma } from '@/lib/prisma';
import { TournamentParticipant, Team } from '@prisma/client';

type ParticipantWithTeam = (TournamentParticipant & { team: Team }) | null;

export const bracketGenerator = {
    generateSingleElimination: async (tournamentId: string) => {
        // Fetch participants sorted by seed
        const participants = await prisma.tournamentParticipant.findMany({
            where: { tournamentId },
            orderBy: { seed: 'asc' },
            include: { team: true },
        });

        const count = participants.length;
        if (count < 2) throw new Error('Need at least 2 participants');

        // Calculate next power of 2 for proper bracket
        const bracketSize = Math.pow(2, Math.ceil(Math.log2(count)));
        const totalRounds = Math.log2(bracketSize);
        const byeCount = bracketSize - count;

        // Standard seeded pairing: 1 vs N, 2 vs N-1, etc.
        const seededParticipants: ParticipantWithTeam[] = [...participants];
        // Fill byes (null entries)
        for (let i = 0; i < byeCount; i++) {
            seededParticipants.push(null);
        }

        // Create all matches round by round
        const allMatches: {
            tournamentId: string;
            round: number;
            matchNumber: number;
            homeTeamId: string | null;
            awayTeamId: string | null;
            status: 'SCHEDULED';
        }[] = [];

        // Pre-calculate match structure for linking
        let matchIndex = 0;
        const matchMap: Record<string, number> = {}; // "round-position" -> index in allMatches

        // Create placeholder structure
        let matchesInRound = bracketSize / 2;
        for (let round = 1; round <= totalRounds; round++) {
            for (let pos = 0; pos < matchesInRound; pos++) {
                matchMap[`${round}-${pos}`] = matchIndex;
                matchIndex++;
            }
            matchesInRound /= 2;
        }

        // Build Round 1 matches with seeded pairings
        const totalFirstRoundMatches = bracketSize / 2;
        for (let i = 0; i < totalFirstRoundMatches; i++) {
            const homeIdx = i;
            const awayIdx = bracketSize - 1 - i;
            const homeParticipant = seededParticipants[homeIdx] ?? null;
            const awayParticipant = seededParticipants[awayIdx] ?? null;

            allMatches.push({
                tournamentId,
                round: 1,
                matchNumber: i + 1,
                homeTeamId: homeParticipant?.teamId ?? null,
                awayTeamId: awayParticipant?.teamId ?? null,
                status: 'SCHEDULED' as const,
            });
        }

        // Build subsequent round placeholders
        let currentMatchesInRound = totalFirstRoundMatches;
        for (let round = 2; round <= totalRounds; round++) {
            currentMatchesInRound /= 2;
            for (let pos = 0; pos < currentMatchesInRound; pos++) {
                allMatches.push({
                    tournamentId,
                    round,
                    matchNumber: allMatches.length + 1,
                    homeTeamId: null,
                    awayTeamId: null,
                    status: 'SCHEDULED' as const,
                });
            }
        }

        // Batch create matches
        await prisma.match.deleteMany({ where: { tournamentId } });

        const createdMatches = [];
        for (const matchData of allMatches) {
            const match = await prisma.match.create({ data: matchData });
            createdMatches.push(match);
        }

        // Link matches: set nextMatchId for bracket advancement
        let offset = 0;
        currentMatchesInRound = totalFirstRoundMatches;
        for (let round = 1; round < totalRounds; round++) {
            const nextRoundOffset = offset + currentMatchesInRound;
            for (let i = 0; i < currentMatchesInRound; i++) {
                const nextMatchIndex = nextRoundOffset + Math.floor(i / 2);
                await prisma.match.update({
                    where: { id: createdMatches[offset + i].id },
                    data: { nextMatchId: createdMatches[nextMatchIndex].id },
                });
            }
            offset += currentMatchesInRound;
            currentMatchesInRound /= 2;
        }

        // Handle byes: auto-advance teams with byes
        for (let i = 0; i < totalFirstRoundMatches; i++) {
            const match = createdMatches[i];
            if (match.homeTeamId && !match.awayTeamId) {
                // Home team gets a bye — auto-advance
                await advanceTeamToNextMatch(match.id, match.homeTeamId);
            } else if (!match.homeTeamId && match.awayTeamId) {
                // Away team gets a bye
                await advanceTeamToNextMatch(match.id, match.awayTeamId);
            }
        }

        // Update tournament status to LIVE
        await prisma.tournament.update({
            where: { id: tournamentId },
            data: { status: 'LIVE' },
        });

        return createdMatches;
    },
};

async function advanceTeamToNextMatch(matchId: string, winnerId: string) {
    // Fetch the match first to know team positions
    const currentMatch = await prisma.match.findUnique({ where: { id: matchId } });
    if (!currentMatch) return;

    // Mark current match as completed with the bye winner
    const updatedMatch = await prisma.match.update({
        where: { id: matchId },
        data: {
            winnerId,
            status: 'COMPLETED',
            homeScore: currentMatch.homeTeamId === winnerId ? 1 : 0,
            awayScore: currentMatch.awayTeamId === winnerId ? 1 : 0,
        },
    });

    // Find next match and place the winner
    if (updatedMatch.nextMatchId) {
        const nextMatch = await prisma.match.findUnique({
            where: { id: updatedMatch.nextMatchId },
        });
        if (nextMatch) {
            const updateData = nextMatch.homeTeamId
                ? { awayTeamId: winnerId }
                : { homeTeamId: winnerId };
            await prisma.match.update({ where: { id: nextMatch.id }, data: updateData });
        }
    }
}
