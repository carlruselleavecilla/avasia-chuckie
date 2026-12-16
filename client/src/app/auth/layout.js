'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/app/context/UserContext';

import Link from 'next/link';
import Button from '@/app/components/Button';

export default function AuthLayout({ children }) {
    const router = useRouter();
    const { user, isInitialized } = useUser();

    useEffect(() => {
        if (isInitialized && user) {
            router.replace('/main/home');
        }
    }, [isInitialized, user, router]);

    if (!isInitialized || user) {
        return null;
    }

    return (
        <main className="flex min-h-screen flex-col lg:flex-row">
            <nav className="bg-primary text-background flex flex-col gap-4 px-8 py-4 lg:w-1/3 lg:shrink-0">
                <section className="border-border/50 flex items-center justify-between border-b pb-4">
                    <h1 className="font-serif text-4xl">avasia</h1>

                    <div className="flex gap-4">
                        <Link href="/auth/login">
                            <Button variant="outline" type="button">
                                Login
                            </Button>
                        </Link>

                        <Link href="/auth/register">
                            <Button variant="outline" type="button">
                                Register
                            </Button>
                        </Link>
                    </div>
                </section>

                <section className="lg:my-auto">
                    <small className="text-accent hidden w-fit border-t-2 py-4 tracking-widest lg:block">YOUR SPACE</small>

                    <h1 className="font-serif text-4xl lg:text-5xl">
                        A place for <br />
                        <span className="text-accent">new beginnings.</span>
                    </h1>

                    <p className="text-muted-primary mt-2">Your personal space to manage your information and stay connected.</p>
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
