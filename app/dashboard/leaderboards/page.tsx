import { leaderboardService } from '@/server/services/leaderboard-service';
import { Trophy, Star, Crown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function LeaderboardsPage() {
    const rankings = await leaderboardService.getGlobalRankings(20);

    const medals = ['🥇', '🥈', '🥉'];

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Leaderboards</h1>
                <p className="text-muted-foreground mt-1">
                    Global player rankings based on performance
                </p>
            </div>

            {/* Top 3 podium */}
            {rankings.length >= 3 && (
                <div className="grid grid-cols-3 gap-3">
                    {[rankings[1], rankings[0], rankings[2]].map((player, idx) => {
                        const position = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                        const isFirst = position === 1;
                        return (
                            <Card
                                key={player.id}
                                className={`border-border/50 text-center ${
                                    isFirst
                                        ? 'ring-2 ring-primary/30 shadow-lg shadow-primary/10 -mt-4'
                                        : ''
                                }`}
                            >
                                <CardContent className="pt-6 pb-4">
                                    <div className="text-4xl mb-2">{medals[position - 1]}</div>
                                    <div
                                        className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center font-bold text-xl mb-2 ${
                                            isFirst
                                                ? 'bg-primary/20 text-primary'
                                                : 'bg-accent text-muted-foreground'
                                        }`}
                                    >
                                        {player.gamertag.charAt(0).toUpperCase()}
                                    </div>
                                    <p className="font-bold text-sm truncate">{player.gamertag}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {player.totalWins}W · {player.totalGoals}G ·{' '}
                                        {player.winRate}%
                                    </p>
                                    <p className="text-lg font-mono font-bold text-primary mt-1">
                                        {Math.round(player.score)}
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Full rankings table */}
            <Card className="border-border/50 overflow-hidden">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Crown className="w-4 h-4 text-primary" />
                        Global Rankings
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border/50">
                        {/* Header */}
                        <div className="grid grid-cols-[40px_1fr_60px_60px_60px_60px_70px] md:grid-cols-[40px_1fr_60px_60px_60px_60px_60px_80px] gap-2 px-4 py-2 text-[10px] uppercase tracking-wider text-muted-foreground font-medium bg-muted/30">
                            <span>#</span>
                            <span>Player</span>
                            <span className="text-center">W</span>
                            <span className="text-center hidden md:block">M</span>
                            <span className="text-center">G</span>
                            <span className="text-center">A</span>
                            <span className="text-center">MOTM</span>
                            <span className="text-right">Score</span>
                        </div>

                        {/* Rows */}
                        <div className="stagger-children">
                            {rankings.map((player, idx) => (
                                <div
                                    key={player.id}
                                    className="grid grid-cols-[40px_1fr_60px_60px_60px_60px_70px] md:grid-cols-[40px_1fr_60px_60px_60px_60px_60px_80px] gap-2 px-4 py-3 items-center hover:bg-accent/30 transition-colors"
                                >
                                    <span className="text-sm font-mono text-muted-foreground">
                                        {idx < 3 ? medals[idx] : idx + 1}
                                    </span>
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary flex-shrink-0">
                                            {player.gamertag.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-medium text-sm truncate">
                                            {player.gamertag}
                                        </span>
                                    </div>
                                    <span className="text-center text-sm text-emerald-500 font-medium">
                                        {player.totalWins}
                                    </span>
                                    <span className="text-center text-sm text-muted-foreground hidden md:block">
                                        {player.totalMatches}
                                    </span>
                                    <span className="text-center text-sm font-medium">
                                        {player.totalGoals}
                                    </span>
                                    <span className="text-center text-sm text-muted-foreground">
                                        {player.totalAssists}
                                    </span>
                                    <span className="text-center text-sm">
                                        {player.motmCount > 0 && (
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px] h-5 px-1.5"
                                            >
                                                <Star className="w-2.5 h-2.5 mr-0.5" />
                                                {player.motmCount}
                                            </Badge>
                                        )}
                                    </span>
                                    <span className="text-right font-mono text-sm font-bold text-primary">
                                        {Math.round(player.score)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {rankings.length === 0 && (
                        <div className="py-16 text-center text-muted-foreground">
                            <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground/20" />
                            <p className="font-medium">No rankings yet</p>
                            <p className="text-sm mt-1">Play some matches to appear here!</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
