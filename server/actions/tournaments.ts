'use server';

import { tournamentService } from '@/server/services/tournament-service';
import { bracketGenerator } from '@/server/services/bracket-generator';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { TournamentType, TournamentStatus } from '@prisma/client';
import { auth } from '@/auth';

const createTournamentSchema = z.object({
    name: z.string().min(3),
    description: z.string().optional(),
    rules: z.string().optional(),
    type: z.nativeEnum(TournamentType),
    minPlayers: z.number().min(2),
    maxPlayers: z.number().max(128),
});

export async function createTournamentAction(prevState: unknown, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) return { error: 'Unauthorized' };

    const data = {
        name: formData.get('name') as string,
        description: (formData.get('description') as string) || undefined,
        rules: (formData.get('rules') as string) || undefined,
        type: formData.get('type') as TournamentType,
        minPlayers: Number(formData.get('minPlayers')),
        maxPlayers: Number(formData.get('maxPlayers')),
    };

    const validated = createTournamentSchema.safeParse(data);
    if (!validated.success) return { error: 'Invalid input' };

    try {
        await tournamentService.createTournament({
            ...validated.data,
            createdById: session.user.id,
        });
        revalidatePath('/dashboard/tournaments');
    } catch {
        return { error: 'Failed to create tournament' };
    }

    redirect('/dashboard/tournaments');
}

export async function generateBracketAction(tournamentId: string) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        await bracketGenerator.generateSingleElimination(tournamentId);
        revalidatePath(`/tournaments/${tournamentId}/bracket`);
        revalidatePath(`/tournaments/${tournamentId}`);
        return { success: true };
    } catch (e: unknown) {
        console.error(e);
        const message = e instanceof Error ? e.message : 'Failed to generate bracket';
        return { error: message };
    }
}

export async function joinTournamentAction(tournamentId: string, teamId: string) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        await tournamentService.addParticipant(tournamentId, teamId);
        revalidatePath(`/tournaments/${tournamentId}`);
        return { success: true };
    } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Failed to join';
        return { error: message };
    }
}

export async function updateTournamentStatusAction(tournamentId: string, status: TournamentStatus) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        await tournamentService.updateStatus(tournamentId, status);
        revalidatePath(`/tournaments/${tournamentId}`);
        revalidatePath('/dashboard/tournaments');
        return { success: true };
    } catch {
        return { error: 'Failed to update status' };
    }
}

export async function deleteTournamentAction(tournamentId: string) {
    const session = await auth();
    if (!session?.user) return { error: 'Unauthorized' };

    try {
        await tournamentService.deleteTournament(tournamentId);
        revalidatePath('/dashboard/tournaments');
    } catch {
        return { error: 'Failed to delete tournament' };
    }
    redirect('/dashboard/tournaments');
}
