'use server';

import { leaderboardService } from '@/server/services/leaderboard-service';

export async function getGlobalRankingsAction(limit = 20) {
    return await leaderboardService.getGlobalRankings(limit);
}

export async function getTournamentLeaderboardAction(tournamentId: string) {
    return await leaderboardService.getTournamentLeaderboard(tournamentId);
}

export async function getPlayerStatsAction(userId: string) {
    return await leaderboardService.getPlayerStats(userId);
}
