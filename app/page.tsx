import Link from 'next/link';
import { auth } from '@/auth';
import { Button } from '@/components/ui/button';
import { Trophy, ArrowRight, Zap, Shield, Users, BarChart3 } from 'lucide-react';

export default async function HomePage() {
    const session = await auth();

    return (
        <div className="min-h-screen flex flex-col bg-background">
            {/* Nav */}
            <nav className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-6xl mx-auto flex items-center justify-between px-6 h-14">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Trophy className="w-4 h-4 text-primary" />
                        </div>
                        <span className="font-bold">FIFA 26 TMS</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        {session ? (
                            <Button asChild>
                                <Link href="/dashboard">Dashboard</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link href="/sign-in">Sign In</Link>
                                </Button>
                                <Button asChild>
                                    <Link href="/sign-up">Get Started</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section className="flex-1 flex items-center justify-center px-6 py-20">
                <div className="max-w-3xl mx-auto text-center animate-slide-up">
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-8">
                        <Zap className="w-3.5 h-3.5" />
                        FIFA 26 Tournament Management
                    </div>

                    <h1 className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
                        Compete. <span className="text-primary">Dominate.</span>{' '}
                        <span className="bg-gradient-to-r from-primary to-cyan-500 bg-clip-text text-transparent">
                            Win.
                        </span>
                    </h1>

                    <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                        The ultimate tournament platform for FIFA 26. Create brackets, manage teams,
                        track stats, and climb the global leaderboard.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button size="lg" asChild className="animate-pulse-glow">
                            <Link href={session ? '/dashboard' : '/sign-up'}>
                                {session ? 'Go to Dashboard' : 'Start Competing'}
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="border-t border-border/50 bg-muted/30">
                <div className="max-w-6xl mx-auto px-6 py-20">
                    <h2 className="text-2xl font-bold text-center mb-12">Everything You Need</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
                        {[
                            {
                                icon: Trophy,
                                title: 'Tournament Engine',
                                desc: 'Single & double elim, round robin, group stage — all formats supported.',
                                color: 'text-primary bg-primary/10',
                            },
                            {
                                icon: Users,
                                title: 'Team Management',
                                desc: 'Flexible rosters, captain system, easy member invites.',
                                color: 'text-blue-500 bg-blue-500/10',
                            },
                            {
                                icon: Shield,
                                title: 'Dispute System',
                                desc: 'Score verification and admin dispute resolution built-in.',
                                color: 'text-orange-500 bg-orange-500/10',
                            },
                            {
                                icon: BarChart3,
                                title: 'Live Leaderboards',
                                desc: 'Goals, assists, MOTM tracking with global rankings.',
                                color: 'text-violet-500 bg-violet-500/10',
                            },
                        ].map((f, i) => (
                            <div
                                key={i}
                                className="group p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                            >
                                <div
                                    className={`w-11 h-11 rounded-xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                                >
                                    <f.icon className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold mb-1">{f.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {f.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border/50">
                <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-primary" />
                        <span>FIFA 26 TMS</span>
                    </div>
                    <p>&copy; {new Date().getFullYear()} All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
