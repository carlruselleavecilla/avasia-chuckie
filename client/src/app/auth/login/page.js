
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useState } from 'react';
import { useUser } from '@/app/context/UserContext';

import Button from '@/app/components/Button';
import TextField from '@/app/components/TextField';

export default function LoginPage() {
    const router = useRouter();
    const { setUser } = useUser();

    const [credentials, setCredentials] = useState({
        username: '',
        password: '',
    });

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleSetCredentials(event) {
        setCredentials({
            ...credentials,
            [event.target.name]: event.target.value,
        });
    }

    async function handleLogin(event) {
        event.preventDefault();

        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Login failed.');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('expiresAt', data.expiresAt);

            const userResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/me`, {
                method: 'GET',
                headers: { Authorization: `Bearer ${data.token}` },
            });

            const userData = await userResponse.json();

            if (!userResponse.ok) {
                throw new Error(Array.isArray(userData.message) ? userData.message.join(' ') : userData.message || 'Unable to retrieve user information.');
            }

            setUser(userData);
            router.push('/main/home');
        } catch (error) {
            setError(error.message || 'Unable to connect to the server.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form className="flex w-full flex-col gap-4" onSubmit={handleLogin}>
            <header className="mb-4">
                <h1 className="mb-2 font-serif text-4xl">Sign in</h1>
                <p className="text-muted-background">Enter your username and password to continue.</p>
            </header>

            <TextField label="Username" htmlFor="login-username" name="username" maxLength="50" placeholder="Enter your username" required value={credentials.username} onChange={handleSetCredentials} />

            <TextField label="Password" htmlFor="login-password" name="password" helper="Forgot Password?" togglePassword={true} type="password" maxLength="50" placeholder="Enter your password" required value={credentials.password} onChange={handleSetCredentials} />

            {error && <p className="text-error text-sm">{error}</p>}

            <Button className="mt-4" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>

            <small className="text-muted-background text-center text-sm">
                Don&apos;t have an account?{' '}
                <Link href="/auth/register" className="text-primary hover:text-primary-hover cursor-pointer transition">
                    Create One
                </Link>
            </small>
        </form>
    );
}
