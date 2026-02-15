'use client';

import { createTournamentAction } from '@/server/actions/tournaments';
import { useActionState } from 'react';
import { TournamentType } from '@prisma/client';
import { Loader2, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export default function CreateTournamentPage() {
    const [state, formAction, pending] = useActionState(createTournamentAction, null);

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Create Tournament</h1>
                <p className="text-muted-foreground mt-1">Set up a new FIFA competition</p>
            </div>

            <Card className="border-border/50">
                <CardContent className="pt-6">
                    <form action={formAction} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Tournament Name</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                placeholder="e.g. Winter Cup 2026"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="Describe your tournament..."
                                rows={3}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rules">Rules</Label>
                            <Textarea
                                id="rules"
                                name="rules"
                                placeholder="Tournament rules and regulations..."
                                rows={3}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="minPlayers">Min Teams</Label>
                                <Input
                                    id="minPlayers"
                                    name="minPlayers"
                                    type="number"
                                    defaultValue={4}
                                    min={2}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="maxPlayers">Max Teams</Label>
                                <Input
                                    id="maxPlayers"
                                    name="maxPlayers"
                                    type="number"
                                    defaultValue={32}
                                    max={128}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Format</Label>
                            <Select name="type" defaultValue={TournamentType.SINGLE_ELIMINATION}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select format" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={TournamentType.SINGLE_ELIMINATION}>
                                        Single Elimination
                                    </SelectItem>
                                    <SelectItem value={TournamentType.DOUBLE_ELIMINATION}>
                                        Double Elimination
                                    </SelectItem>
                                    <SelectItem value={TournamentType.ROUND_ROBIN}>
                                        Round Robin
                                    </SelectItem>
                                    <SelectItem value={TournamentType.GROUP_KNOCKOUT}>
                                        Group + Knockout
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {state?.error && (
                            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                                {state.error}
                            </p>
                        )}

                        <div className="flex justify-end pt-2">
                            <Button type="submit" disabled={pending}>
                                {pending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <Trophy className="w-4 h-4 mr-2" />
                                        Create Tournament
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
