import { prisma } from '@/lib/prisma';
import { TournamentType, TournamentStatus } from '@prisma/client';

export const tournamentService = {
    createTournament: async (data: {
        name: string;
        description?: string;
        rules?: string;
        type: TournamentType;
        minPlayers: number;
        maxPlayers: number;
        startDate?: Date;
        createdById?: string;
    }) => {
        return await prisma.tournament.create({ data });
    },

    getTournament: async (id: string) => {
        return await prisma.tournament.findUnique({
            where: { id },
            include: {
                createdBy: true,
                participants: {
                    include: {
                        team: {
                            include: {
                                members: { include: { user: true } },
                                captain: true,
                            },
                        },
                    },
                    orderBy: { seed: 'asc' },
                },
                matches: {
                    include: {
                        homeTeam: true,
                        awayTeam: true,
                        winner: true,
                    },
                    orderBy: [{ round: 'asc' }, { matchNumber: 'asc' }],
                },
            },
        });
    },

    listTournaments: async (status?: TournamentStatus) => {
        return await prisma.tournament.findMany({
            where: status ? { status } : undefined,
            include: {
                _count: { select: { participants: true, matches: true } },
                createdBy: { select: { gamertag: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    },

    updateStatus: async (id: string, status: TournamentStatus) => {
        return await prisma.tournament.update({
            where: { id },
            data: { status },
        });
    },

    addParticipant: async (tournamentId: string, teamId: string) => {
        const tournament = await prisma.tournament.findUnique({
            where: { id: tournamentId },
            include: { participants: true },
        });

        if (!tournament) throw new Error('Tournament not found');
        if (
            tournament.status !== TournamentStatus.REGISTRATION &&
            tournament.status !== TournamentStatus.DRAFT
        ) {
            throw new Error('Tournament is not open for registration');
        }
        if (tournament.participants.length >= tournament.maxPlayers) {
            throw new Error('Tournament is full');
        }

        // Auto-assign seed based on entry order
        const nextSeed = tournament.participants.length + 1;

        return await prisma.tournamentParticipant.create({
            data: {
                tournamentId,
                teamId,
                seed: nextSeed,
            },
        });
    },

    removeParticipant: async (tournamentId: string, teamId: string) => {
        return await prisma.tournamentParticipant.delete({
            where: { tournamentId_teamId: { tournamentId, teamId } },
        });
    },

    deleteTournament: async (id: string) => {
        return await prisma.tournament.delete({ where: { id } });
    },
};
