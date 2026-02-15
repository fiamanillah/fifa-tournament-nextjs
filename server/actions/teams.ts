'use server';

import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';

const createTeamSchema = z.object({
    name: z.string().min(2).max(30),
    logo: z.string().optional(),
});

export async function createTeamAction(prevState: unknown, formData: FormData) {
    const session = await auth();
    if (!session?.user?.id) return { error: 'Unauthorized' };

    const data = {
        name: formData.get('name') as string,
        logo: (formData.get('logo') as string) || undefined,
    };

    const validated = createTeamSchema.safeParse(data);
    if (!validated.success) return { error: 'Invalid input' };

    try {
        const team = await prisma.team.create({
            data: {
                name: validated.data.name,
                logo: validated.data.logo,
                captainId: session.user.id,
                members: {
                    create: {
                        userId: session.user.id,
                    },
                },
            },
        });
        revalidatePath('/dashboard/teams');
        return { success: true, teamId: team.id };
    } catch {
        return { error: 'Failed to create team' };
    }
}

export async function addTeamMemberAction(teamId: string, email: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: 'Unauthorized' };

    const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: { members: true },
    });

    if (!team || team.captainId !== session.user.id) {
        return { error: 'Only captain can add members' };
    }

    const userToAdd = await prisma.user.findFirst({
        where: { OR: [{ email }, { gamertag: email }] },
    });
    if (!userToAdd) return { error: 'User not found. Try email or gamertag.' };

    const alreadyMember = team.members.some(m => m.userId === userToAdd.id);
    if (alreadyMember) return { error: 'User is already a member' };

    try {
        await prisma.teamMember.create({
            data: {
                teamId,
                userId: userToAdd.id,
            },
        });
        revalidatePath('/dashboard/teams');
        return { success: true };
    } catch {
        return { error: 'Failed to add member' };
    }
}

export async function removeTeamMemberAction(teamId: string, userId: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: 'Unauthorized' };

    const team = await prisma.team.findUnique({ where: { id: teamId } });
    if (!team || team.captainId !== session.user.id) {
        return { error: 'Only captain can remove members' };
    }

    if (userId === team.captainId) {
        return { error: 'Cannot remove the captain' };
    }

    try {
        await prisma.teamMember.delete({
            where: { teamId_userId: { teamId, userId } },
        });
        revalidatePath('/dashboard/teams');
        return { success: true };
    } catch {
        return { error: 'Failed to remove member' };
    }
}

export async function deleteTeamAction(teamId: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: 'Unauthorized' };

    const team = await prisma.team.findUnique({ where: { id: teamId } });
    if (!team || team.captainId !== session.user.id) {
        return { error: 'Only captain can delete team' };
    }

    try {
        await prisma.team.delete({ where: { id: teamId } });
        revalidatePath('/dashboard/teams');
        return { success: true };
    } catch {
        return { error: 'Failed to delete team' };
    }
}

export async function getUserTeamsAction() {
    const session = await auth();
    if (!session?.user?.id) return [];

    return await prisma.team.findMany({
        where: {
            members: { some: { userId: session.user.id } },
        },
        include: {
            _count: { select: { members: true } },
            members: { include: { user: { select: { id: true, gamertag: true, avatar: true } } } },
            captain: { select: { id: true, gamertag: true } },
        },
    });
}
