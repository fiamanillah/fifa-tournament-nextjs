'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { completeMatchAction } from '@/server/actions/matches';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Match, Team } from '@prisma/client';

interface ReportScoreModalProps {
    match: Match & { homeTeam: Team | null; awayTeam: Team | null };
    isOpen: boolean;
    onClose: () => void;
}

export function ReportScoreModal({ match, isOpen, onClose }: ReportScoreModalProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        const homeScore = Number(formData.get('homeScore'));
        const awayScore = Number(formData.get('awayScore'));

        // Directly complete the match (admin/simplified flow)
        const res = await completeMatchAction(match.id, homeScore, awayScore);
        setLoading(false);

        if (res?.error) {
            alert(res.error);
        } else {
            router.refresh();
            onClose();
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Report Score — Match #{match.matchNumber}</DialogTitle>
                    <DialogDescription>Enter the final score for this match</DialogDescription>
                </DialogHeader>

                <form action={handleSubmit} className="space-y-6">
                    {/* Teams display */}
                    <div className="flex items-center justify-between gap-4 py-2">
                        <div className="text-center flex-1">
                            <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center font-bold text-primary mb-1">
                                {match.homeTeam?.name?.charAt(0) ?? '?'}
                            </div>
                            <p className="font-medium text-sm truncate">
                                {match.homeTeam?.name ?? 'TBD'}
                            </p>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground px-3">VS</span>
                        <div className="text-center flex-1">
                            <div className="w-12 h-12 mx-auto rounded-xl bg-accent flex items-center justify-center font-bold mb-1">
                                {match.awayTeam?.name?.charAt(0) ?? '?'}
                            </div>
                            <p className="font-medium text-sm truncate">
                                {match.awayTeam?.name ?? 'TBD'}
                            </p>
                        </div>
                    </div>

                    {/* Score inputs */}
                    <div className="grid grid-cols-2 gap-6">
                        <div className="text-center space-y-2">
                            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                                Home
                            </Label>
                            <Input
                                name="homeScore"
                                type="number"
                                min={0}
                                defaultValue={match.homeScore ?? 0}
                                className="text-center text-3xl font-mono h-16"
                            />
                        </div>
                        <div className="text-center space-y-2">
                            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                                Away
                            </Label>
                            <Input
                                name="awayScore"
                                type="number"
                                min={0}
                                defaultValue={match.awayScore ?? 0}
                                className="text-center text-3xl font-mono h-16"
                            />
                        </div>
                    </div>

                    {/* Evidence */}
                    <div className="space-y-2">
                        <Label className="text-xs">Proof Screenshot URL (optional)</Label>
                        <Input
                            name="evidenceUrl"
                            placeholder="https://..."
                            defaultValue={match.evidenceUrl ?? ''}
                        />
                    </div>

                    {match.status === 'DISPUTED' && (
                        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                            This match is disputed. Admin action required.
                        </div>
                    )}

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                'Submit Score'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
