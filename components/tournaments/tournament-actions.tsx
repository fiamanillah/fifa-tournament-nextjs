'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { generateBracketAction, updateTournamentStatusAction } from '@/server/actions/tournaments';
import { Loader2, Brackets, CheckCircle, UserPlus } from 'lucide-react';
import { TournamentStatus } from '@prisma/client';

interface TournamentActionsProps {
    tournamentId: string;
    status: string;
    isAdmin: boolean;
    participantCount: number;
    hasMatches: boolean;
}

export function TournamentActions({
    tournamentId,
    status,
    isAdmin,
    participantCount,
    hasMatches,
}: TournamentActionsProps) {
    const [loading, setLoading] = useState<string | null>(null);
    const router = useRouter();

    async function handleAction(action: string) {
        setLoading(action);
        try {
            if (action === 'generate') {
                const res = await generateBracketAction(tournamentId);
                if (res.error) alert(res.error);
            } else if (action === 'open') {
                await updateTournamentStatusAction(tournamentId, TournamentStatus.REGISTRATION);
            } else if (action === 'start') {
                await updateTournamentStatusAction(tournamentId, TournamentStatus.LIVE);
            } else if (action === 'complete') {
                await updateTournamentStatusAction(tournamentId, TournamentStatus.COMPLETED);
            }
            router.refresh();
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(null);
        }
    }

    return (
        <div className="flex flex-wrap gap-3">
            {/* View bracket */}
            {hasMatches && (
                <Button variant="outline" asChild>
                    <Link href={`/tournaments/${tournamentId}/bracket`}>
                        <Brackets className="w-4 h-4 mr-2" />
                        View Bracket
                    </Link>
                </Button>
            )}

            {isAdmin && (
                <>
                    {/* Status transitions */}
                    {status === 'DRAFT' && (
                        <Button
                            variant="outline"
                            onClick={() => handleAction('open')}
                            disabled={loading !== null}
                        >
                            {loading === 'open' ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <UserPlus className="w-4 h-4 mr-2" />
                            )}
                            Open Registration
                        </Button>
                    )}

                    {/* Generate bracket */}
                    {(status === 'REGISTRATION' || status === 'DRAFT') &&
                        participantCount >= 2 &&
                        !hasMatches && (
                            <Button
                                onClick={() => handleAction('generate')}
                                disabled={loading !== null}
                            >
                                {loading === 'generate' ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <Brackets className="w-4 h-4 mr-2" />
                                )}
                                Generate Bracket
                            </Button>
                        )}

                    {status === 'LIVE' && (
                        <Button
                            variant="secondary"
                            onClick={() => handleAction('complete')}
                            disabled={loading !== null}
                        >
                            {loading === 'complete' ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            )}
                            Mark Completed
                        </Button>
                    )}
                </>
            )}
        </div>
    );
}
