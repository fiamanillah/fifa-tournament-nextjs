'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signUpAction } from '@/server/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Loader2 } from 'lucide-react';

export default function SignUpPage() {
    const [state, formAction, pending] = useActionState(signUpAction, null);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            {/* Background decoration */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-80 h-80 rounded-full bg-cyan-500/5 blur-3xl" />
            </div>

            <Card className="w-full max-w-md relative animate-fade-in border-border/50 shadow-xl">
                <CardHeader className="text-center space-y-4">
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <Trophy className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
                        <CardDescription>Join the FIFA 26 Tournament arena</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <form action={formAction} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="gamertag">Gamertag</Label>
                            <Input
                                id="gamertag"
                                name="gamertag"
                                placeholder="xXProPlayerXx"
                                required
                                minLength={3}
                                maxLength={20}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="player@example.com"
                                required
                                autoComplete="email"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                required
                                minLength={6}
                                autoComplete="new-password"
                            />
                        </div>

                        {state?.error && (
                            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                                {state.error}
                            </p>
                        )}

                        <Button type="submit" className="w-full" disabled={pending}>
                            {pending ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/sign-in" className="text-primary hover:underline font-medium">
                            Sign in
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
