import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            authorize: async credentials => {
                const schema = z.object({
                    email: z.string().email(),
                    password: z.string().min(6),
                });

                const parsed = schema.safeParse(credentials);
                if (!parsed.success) return null;

                const { email, password } = parsed.data;

                const user = await prisma.user.findUnique({
                    where: { email },
                });

                if (!user) return null;

                const isValid = await bcrypt.compare(password, user.passwordHash);
                if (!isValid) return null;

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name ?? user.gamertag,
                    role: user.role,
                    gamertag: user.gamertag,
                };
            },
        }),
    ],
    pages: {
        signIn: '/sign-in',
    },
    callbacks: {
        jwt({ token, user }) {
            if (user) {
                token.id = user.id as string;
                token.role = (user as { role: Role }).role;
                token.gamertag = (user as { gamertag: string }).gamertag;
            }
            return token;
        },
        session({ session, token }) {
            session.user.id = token.id as string;
            session.user.role = token.role as Role;
            session.user.gamertag = token.gamertag as string;
            return session;
        },
    },
});
