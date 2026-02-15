import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { Users, Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreateTeamButton } from '@/components/teams/create-team-button';

export default async function TeamsPage() {
    const session = await auth();

    const teams = await prisma.team.findMany({
        where: {
            members: { some: { userId: session?.user?.id } },
        },
        include: {
            _count: { select: { members: true, tournaments: true } },
            members: {
                include: {
                    user: { select: { id: true, gamertag: true, avatar: true } },
                },
            },
            captain: { select: { id: true, gamertag: true } },
        },
    });

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">My Teams</h1>
                    <p className="text-muted-foreground mt-1">Manage your rosters and squads</p>
                </div>
                <CreateTeamButton />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
                {teams.map(team => (
                    <Card
                        key={team.id}
                        className="border-border/50 hover:border-primary/30 transition-all duration-300"
                    >
                        <CardContent className="p-5">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-cyan-500/20 flex items-center justify-center text-primary font-bold text-xl">
                                    {team.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-lg truncate">{team.name}</h3>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span>{team._count.members} members</span>
                                        <span>·</span>
                                        <span>{team._count.tournaments} tournaments</span>
                                    </div>
                                </div>
                            </div>

                            {/* Captain badge */}
                            {session?.user?.id === team.captainId && (
                                <Badge
                                    variant="outline"
                                    className="mb-3 text-primary border-primary/30 bg-primary/5"
                                >
                                    <Crown className="w-3 h-3 mr-1" />
                                    Captain
                                </Badge>
                            )}

                            {/* Members */}
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                    Roster
                                </p>
                                <div className="space-y-1.5">
                                    {team.members.map(member => (
                                        <div
                                            key={member.id}
                                            className="flex items-center gap-2 text-sm"
                                        >
                                            <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-[10px] font-bold">
                                                {member.user.gamertag.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="truncate flex-1">
                                                {member.user.gamertag}
                                            </span>
                                            {member.userId === team.captainId && (
                                                <Crown className="w-3 h-3 text-primary" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {teams.length === 0 && (
                <Card className="border-dashed border-border/50">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <Users className="w-12 h-12 text-muted-foreground/30 mb-4" />
                        <h3 className="font-semibold mb-1">No teams yet</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Create a team to join tournaments
                        </p>
                        <CreateTeamButton />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
