'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useState } from 'react';

import Button from '@/app/components/Button';
import TextField from '@/app/components/TextField';

export default function RegisterPage() {
    const router = useRouter();

    const [credentials, setCredentials] = useState({
        fullName: '',
        nickname: '',
        birthDate: '',
        mobileNumber: '',
        address: '',
        username: '',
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

    async function handleRegister(event) {
        event.preventDefault();

        setError('');
        setIsSubmitting(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Registration failed.');
            }

            router.push('/auth/login');
        } catch (error) {
            setError(error.message || 'Unable to connect to the server.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <form className="flex w-full flex-col gap-4" onSubmit={handleRegister}>
            <header className="mb-4">
                <h1 className="mb-2 font-serif text-4xl">Create an account</h1>
                <p className="text-muted-background">Enter your details to create your account.</p>
            </header>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="Full Name" htmlFor="register-fullname" name="fullName" maxLength="100" placeholder="Full name" required value={credentials.fullName} onChange={handleSetCredentials} />

                <TextField label="Nickname" htmlFor="register-nickname" name="nickname" maxLength="50" placeholder="Nickname" required value={credentials.nickname} onChange={handleSetCredentials} />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="Birthdate" htmlFor="register-birthdate" name="birthDate" type="date" required value={credentials.birthDate} onChange={handleSetCredentials} />

                <TextField label="Mobile Number" htmlFor="register-mobile-number" name="mobileNumber" type="tel" maxLength="11" placeholder="Mobile number" required value={credentials.mobileNumber} onChange={handleSetCredentials} />
            </div>

            <TextField label="Address" htmlFor="register-address" name="address" maxLength="100" placeholder="Enter your address" required value={credentials.address} onChange={handleSetCredentials} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="Username" htmlFor="register-username" name="username" maxLength="50" placeholder="Choose a username" required value={credentials.username} onChange={handleSetCredentials} />

                <TextField label="Email" htmlFor="register-email" name="email" type="email" maxLength="50" placeholder="Enter your email" required value={credentials.email} onChange={handleSetCredentials} />
            </div>

            <TextField label="Password" htmlFor="register-password" name="password" togglePassword={true} type="password" maxLength="50" placeholder="Create a password" required value={credentials.password} onChange={handleSetCredentials} />

            <TextField label="Confirm Password" htmlFor="register-confirm-password" name="confirmPassword" togglePassword={true} type="password" maxLength="50" placeholder="Confirm your password" required value={credentials.confirmPassword} onChange={handleSetCredentials} />

            {error && <p className="text-error text-sm">{error}</p>}

            <Button className="mt-4" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>

            <small className="text-muted-background text-center text-sm">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-primary hover:text-primary-hover cursor-pointer transition">
                    Sign in
                </Link>
            </small>
        </form>
    );
}
