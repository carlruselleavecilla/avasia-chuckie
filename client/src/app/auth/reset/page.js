'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useState } from 'react';

import Button from '@/app/components/Button';
import TextField from '@/app/components/TextField';

export default function ResetPage() {
    const router = useRouter();

    const [credentials, setCredentials] = useState({
        email: '',
        password: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleSetCredentials(event) {
        setCredentials({
            ...credentials,
            [event.target.name]: event.target.value,
        });
    }

    async function handleReset(event) {
        event.preventDefault();

        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Password reset failed.');
            }

            router.push('/auth/login');
        } catch (error) {
            setError(error.message || 'Unable to connect to the server.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form className="flex w-full flex-col gap-4" onSubmit={handleReset}>
            <header className="mb-4">
                <h1 className="mb-2 font-serif text-4xl">Reset Password</h1>
                <p className="text-muted-background">Enter your email and choose a new password.</p>
            </header>

            <TextField label="Email" htmlFor="reset-email" name="email" type="email" maxLength="50" placeholder="Enter your email" required value={credentials.email} onChange={handleSetCredentials} />

            <TextField label="New Password" htmlFor="reset-password" name="password" togglePassword={true} type="password" maxLength="50" placeholder="Enter your new password" required value={credentials.password} onChange={handleSetCredentials} />

            <TextField label="Confirm Password" htmlFor="reset-confirm-password" name="confirmPassword" togglePassword={true} type="password" maxLength="50" placeholder="Confirm your new password" required value={credentials.confirmPassword} onChange={handleSetCredentials} />

            {error && <p className="text-error text-sm">{error}</p>}

            <Button className="mt-4" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
            </Button>

            <small className="text-muted-background text-center text-sm">
                Remembered your password?{' '}
                <Link href="/auth/login" className="text-primary hover:text-primary-hover cursor-pointer transition">
                    Sign in
                </Link>
            </small>
        </form>
    );
}
