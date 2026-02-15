import { prisma } from './lib/prisma';

async function main() {
    try {
        await prisma.$connect();
        console.log('Successfully connected to database');
    } catch (e) {
        console.error('Failed to connect:', e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
