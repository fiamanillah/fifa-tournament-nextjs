import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { Sidebar, MobileSidebar } from '@/components/shared/sidebar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const session = await auth();

    if (!session?.user) {
        redirect('/sign-in');
    }

    return (
        <div className="h-screen flex overflow-hidden">
            {/* Desktop sidebar */}
            <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border/50 bg-sidebar z-30">
                <Sidebar />
            </aside>

            {/* Main content */}
            <div className="flex-1 md:pl-64 flex flex-col">
                {/* Top bar */}
                <header className="h-14 border-b border-border/50 flex items-center px-4 md:px-6 sticky top-0 bg-background/80 backdrop-blur-md z-20">
                    <MobileSidebar />
                    <div className="flex-1" />
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">{children}</main>
            </div>
        </div>
    );
}
