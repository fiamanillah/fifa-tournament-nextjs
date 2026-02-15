import { DefaultSession } from 'next-auth';
import { Role } from '@prisma/client';

declare module 'next-auth' {
    interface Session {
        user: {
            id: string;
            role: Role;
            gamertag: string;
        } & DefaultSession['user'];
    }

    interface User {
        role: Role;
        gamertag: string;
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        id: string;
        role: Role;
        gamertag: string;
    }
}
