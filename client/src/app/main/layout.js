'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/app/context/UserContext';

import Link from 'next/link';
import Button from '@/app/components/Button';

import calculateAge from '@/app/utilities/calculateAge';

export default function MainLayout({ children }) {
    const router = useRouter();
    const { user, setUser, isInitialized } = useUser();

    useEffect(() => {
        if (isInitialized && !user) {
            router.replace('/auth/login');
        }
    }, [isInitialized, user, router]);

    async function handleLogout() {
        const token = localStorage.getItem('token');

        try {
            if (token) {
                await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
            }
        } catch (error) {
            console.error('Logout request failed:', error);
        }

        localStorage.removeItem('token');
        localStorage.removeItem('expiresAt');

        setUser(null);
        router.push('/auth/login');
    }

    if (!isInitialized || !user) {
        return null;
    }

    return (
        <main className="flex min-h-screen flex-col lg:flex-row">
            <nav className="bg-primary text-background flex flex-col gap-4 px-8 py-4 lg:w-1/3 lg:shrink-0">
                <section className="lg:border-border/50 flex items-center justify-between border-b-0 pb-4 lg:border-b">
                    <h1 className="font-serif text-4xl">avasia</h1>
                    <div className="flex gap-4">
                        <Link href="/main/home">
                            <Button variant="outline" type="button">
                                Home
                            </Button>
                        </Link>

                        <Button variant="error" type="button" onClick={handleLogout}>
                            Logout
                        </Button>
                    </div>
                </section>

                <section className="hidden lg:my-auto lg:block">
                    <small className="text-accent block w-fit border-t-2 py-4 tracking-widest">AGE</small>

                    <h1 className="font-serif text-4xl lg:text-5xl">{calculateAge(user?.birthDate)}</h1>

                    <p className="text-muted-primary mt-2">Every year brings new experiences, new perspectives, and another chapter worth exploring.</p>
                </section>

                <footer className="border-border/50 mt-auto hidden justify-between border-t pt-4 lg:flex">
                    <small className="text-muted-primary tracking-widest">CHUCKIE</small>

                    <small className="text-muted-primary tracking-widest">OJT</small>
                </footer>
            </nav>

            <section className="flex flex-1 flex-col px-8 py-4 lg:p-8">
                <div className="mx-auto mb-4 w-full max-w-lg lg:my-auto">{children}</div>

                <footer className="border-border/50 mt-auto flex justify-between border-t pt-4 lg:hidden">
                    <small className="text-muted-background tracking-widest">CHUCKIE</small>

                    <small className="text-muted-background tracking-widest">OJT</small>
                </footer>
            </section>
        </main>
    );
}
