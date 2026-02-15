'use server';

import { matchService } from '@/server/services/match-service';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

const reportScoreSchema = z.object({
    matchId: z.string(),
    homeScore: z.number().min(0),
    awayScore: z.number().min(0),
    evidenceUrl: z.string().optional(),
});

export async function reportScoreAction(prevState: unknown, formData: FormData) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    const data = {
        matchId: formData.get('matchId') as string,
        homeScore: Number(formData.get('homeScore')),
        awayScore: Number(formData.get('awayScore')),
        evidenceUrl: (formData.get('evidenceUrl') as string) || undefined,
    };

    const validated = reportScoreSchema.safeParse(data);
    if (!validated.success) return { error: 'Invalid score data' };

    try {
        await matchService.reportScore(
            validated.data.matchId,
            validated.data.homeScore,
            validated.data.awayScore,
            '', // reportedByTeamId — would come from session context
            validated.data.evidenceUrl
        );

        revalidatePath(`/tournaments`);
        return { success: true };
    } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Failed to report score';
        return { error: message };
    }
}

export async function completeMatchAction(matchId: string, homeScore: number, awayScore: number) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        await matchService.completeMatch(matchId, homeScore, awayScore);
        revalidatePath('/tournaments');
        return { success: true };
    } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Failed to complete match';
        return { error: message };
    }
}

export async function disputeMatchAction(matchId: string) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        await matchService.disputeMatch(matchId);
        revalidatePath('/tournaments');
        return { success: true };
    } catch {
        return { error: 'Failed to dispute match' };
    }
}

export async function resolveDisputeAction(matchId: string, homeScore: number, awayScore: number) {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') return { error: 'Admin only' };

    try {
        await matchService.resolveDispute(matchId, homeScore, awayScore);
        revalidatePath('/tournaments');
        return { success: true };
    } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Failed to resolve dispute';
        return { error: message };
    }
}
