import { prisma } from '@/lib/prisma';

export const leaderboardService = {
    getGlobalRankings: async (limit = 20) => {
        // Aggregate player stats across all tournaments
        const players = await prisma.user.findMany({
            include: {
                matchStats: true,
                teamMemberships: {
                    include: {
                        team: {
                            include: {
                                wonMatches: true,
                                homeMatches: { where: { status: 'COMPLETED' } },
                                awayMatches: { where: { status: 'COMPLETED' } },
                            },
                        },
                    },
                },
            },
        });

        const rankings = players.map(player => {
            const totalGoals = player.matchStats.reduce((sum, s) => sum + s.goals, 0);
            const totalAssists = player.matchStats.reduce((sum, s) => sum + s.assists, 0);
            const totalYellowCards = player.matchStats.reduce((sum, s) => sum + s.yellowCards, 0);
            const totalRedCards = player.matchStats.reduce((sum, s) => sum + s.redCards, 0);
            const motmCount = player.matchStats.filter(s => s.manOfTheMatch).length;

            // Calculate wins from teams
            let totalWins = 0;
            let totalMatches = 0;
            for (const membership of player.teamMemberships) {
                totalWins += membership.team.wonMatches.length;
                totalMatches +=
                    membership.team.homeMatches.length + membership.team.awayMatches.length;
            }

            const winRate = totalMatches > 0 ? (totalWins / totalMatches) * 100 : 0;

            return {
                id: player.id,
                gamertag: player.gamertag,
                avatar: player.avatar,
                totalGoals,
                totalAssists,
                totalYellowCards,
                totalRedCards,
                motmCount,
                totalWins,
                totalMatches,
                winRate: Math.round(winRate),
                // Ranking score: wins * 3 + goals * 1 + assists * 0.5 + MOTM * 2
                score: totalWins * 3 + totalGoals + totalAssists * 0.5 + motmCount * 2,
            };
        });

        return rankings.sort((a, b) => b.score - a.score).slice(0, limit);
    },

    getTournamentLeaderboard: async (tournamentId: string) => {
        const matches = await prisma.match.findMany({
            where: { tournamentId, status: 'COMPLETED' },
            include: {
                stats: { include: { user: true } },
            },
        });

        const playerMap = new Map<
            string,
            { gamertag: string; goals: number; assists: number; motm: number }
        >();

        for (const match of matches) {
            for (const stat of match.stats) {
                const existing = playerMap.get(stat.userId) ?? {
                    gamertag: stat.user.gamertag,
                    goals: 0,
                    assists: 0,
                    motm: 0,
                };
                existing.goals += stat.goals;
                existing.assists += stat.assists;
                existing.motm += stat.manOfTheMatch ? 1 : 0;
                playerMap.set(stat.userId, existing);
            }
        }

        return Array.from(playerMap.entries())
            .map(([id, data]) => ({ id, ...data }))
            .sort((a, b) => b.goals - a.goals);
    },

    getPlayerStats: async (userId: string) => {
        const stats = await prisma.matchStat.findMany({
            where: { userId },
            include: {
                match: {
                    include: {
                        tournament: { select: { name: true } },
                        homeTeam: { select: { name: true } },
                        awayTeam: { select: { name: true } },
                    },
                },
            },
        });

        const totalGoals = stats.reduce((sum, s) => sum + s.goals, 0);
        const totalAssists = stats.reduce((sum, s) => sum + s.assists, 0);
        const totalYellowCards = stats.reduce((sum, s) => sum + s.yellowCards, 0);
        const totalRedCards = stats.reduce((sum, s) => sum + s.redCards, 0);
        const motmCount = stats.filter(s => s.manOfTheMatch).length;
        const matchesPlayed = stats.length;

        return {
            totalGoals,
            totalAssists,
            totalYellowCards,
            totalRedCards,
            motmCount,
            matchesPlayed,
            recentMatches: stats.slice(-10).reverse(),
        };
    },
};
