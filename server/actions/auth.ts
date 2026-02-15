'use server';

import { prisma } from '@/lib/prisma';
import { signIn } from '@/auth';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { redirect } from 'next/navigation';

const signUpSchema = z.object({
    gamertag: z.string().min(3).max(20),
    email: z.string().email(),
    password: z.string().min(6),
});

const signInSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

export async function signUpAction(prevState: unknown, formData: FormData) {
    const data = {
        gamertag: formData.get('gamertag') as string,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
    };

    const validated = signUpSchema.safeParse(data);
    if (!validated.success) {
        return { error: validated.error.issues[0]?.message ?? 'Invalid input' };
    }

    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [{ email: validated.data.email }, { gamertag: validated.data.gamertag }],
        },
    });

    if (existingUser) {
        if (existingUser.email === validated.data.email) {
            return { error: 'An account with this email already exists' };
        }
        return { error: 'This gamertag is already taken' };
    }

    const passwordHash = await bcrypt.hash(validated.data.password, 12);

    await prisma.user.create({
        data: {
            gamertag: validated.data.gamertag,
            email: validated.data.email,
            passwordHash,
            name: validated.data.gamertag,
        },
    });

    // Auto sign-in after signup
    try {
        await signIn('credentials', {
            email: validated.data.email,
            password: validated.data.password,
            redirect: false,
        });
    } catch {
        // If auto-signin fails, just redirect to sign-in
        redirect('/sign-in');
    }

    redirect('/dashboard');
}

export async function signInAction(prevState: unknown, formData: FormData) {
    const data = {
        email: formData.get('email') as string,
        password: formData.get('password') as string,
    };

    const validated = signInSchema.safeParse(data);
    if (!validated.success) {
        return { error: 'Invalid email or password' };
    }

    try {
        await signIn('credentials', {
            email: validated.data.email,
            password: validated.data.password,
            redirect: false,
        });
    } catch {
        return { error: 'Invalid email or password' };
    }

    redirect('/dashboard');
}
