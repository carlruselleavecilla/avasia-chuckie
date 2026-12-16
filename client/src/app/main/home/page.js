
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/context/UserContext';

import Button from '@/app/components/Button';
import TextField from '@/app/components/TextField';

import calculateAge from '@/app/utilities/calculateAge';

export default function HomePage() {
    const router = useRouter();

    const { user, setUser } = useUser();

    const [isEditing, setIsEditing] = useState(false);
    const [originalUser, setOriginalUser] = useState(null);

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeactivating, setIsDeactivating] = useState(false);

    function handleFullNameChange(event) {
        setUser({
            ...user,
            fullName: event.target.value,
        });
    }

    function handleNicknameChange(event) {
        setUser({
            ...user,
            nickname: event.target.value,
        });
    }

    function handleBirthDateChange(event) {
        setUser({
            ...user,
            birthDate: event.target.value,
        });
    }

    function handleMobileNumberChange(event) {
        setUser({
            ...user,
            mobileNumber: event.target.value,
        });
    }

    function handleAddressChange(event) {
        setUser({
            ...user,
            address: event.target.value,
        });
    }

    function handleEdit() {
        setOriginalUser({ ...user });
        setError('');
        setIsEditing(true);
    }

    function handleCancel() {
        setUser(originalUser);
        setIsEditing(false);
        setError('');
    }

    async function handleSave(event) {
        event.preventDefault();

        setError('');
        setIsSubmitting(true);

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/update/me`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    fullName: user.fullName,
                    nickname: user.nickname,
                    birthDate: user.birthDate,
                    mobileNumber: user.mobileNumber,
                    address: user.address,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'User update failed.');
            }

            setUser(data);
            setIsEditing(false);
        } catch (error) {
            setError(error.message || 'Unable to connect to the server.');
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleDeactivate() {
        const confirmed = window.confirm('Are you sure you want to deactivate your account? You will immediately lose access to your account. This action cannot be undone through the application.');

        if (!confirmed) {
            return;
        }

        setError('');
        setIsDeactivating(true);

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/deactivate/me`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Account deactivation failed.');
            }

            localStorage.removeItem('token');
            localStorage.removeItem('expiresAt');

            setUser(null);

            router.replace('/auth/login');
        } catch (error) {
            setError(error.message || 'Unable to connect to the server.');
        } finally {
            setIsDeactivating(false);
        }
    }

    return (
        <form className="flex w-full flex-col gap-4" onSubmit={handleSave}>
            <header className="mb-4">
                <h1 className="mb-2 font-serif text-4xl">Your Profile</h1>

                <p className="text-muted-background">Manage your personal information and account details.</p>
            </header>

            <section className="bg-primary text-background flex flex-col gap-2 rounded-lg p-4 lg:hidden">
                <small className="text-accent tracking-widest">AGE</small>

                <div className="grid grid-cols-[1fr_auto] items-stretch gap-4">
                    <p className="text-muted-primary">Every year brings new experiences, new perspectives, and another chapter worth exploring.</p>

                    <h2 className="flex items-center font-serif text-5xl">{calculateAge(user?.birthDate)}</h2>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="Full Name" htmlFor="home-fullname" maxLength="100" placeholder="Full name" disabled={!isEditing} required value={user?.fullName ?? ''} onChange={handleFullNameChange} />

                <TextField label="Nickname" htmlFor="home-nickname" maxLength="50" placeholder="Nickname" disabled={!isEditing} required value={user?.nickname ?? ''} onChange={handleNicknameChange} />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="Birthdate" htmlFor="home-birthdate" type="date" disabled={!isEditing} required value={user?.birthDate?.slice(0, 10) ?? ''} onChange={handleBirthDateChange} />

                <TextField label="Mobile Number" htmlFor="home-mobile-number" type="tel" maxLength="11" placeholder="Mobile number" disabled={!isEditing} required value={user?.mobileNumber ?? ''} onChange={handleMobileNumberChange} />
            </div>

            <TextField label="Address" htmlFor="home-address" maxLength="100" placeholder="Enter your address" disabled={!isEditing} required value={user?.address ?? ''} onChange={handleAddressChange} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TextField label="Username" htmlFor="home-username" maxLength="50" placeholder="Username" disabled={true} required value={user?.username ?? ''} />

                <TextField label="Email" htmlFor="home-email" type="email" maxLength="50" placeholder="Email address" disabled={true} required value={user?.email ?? ''} />
            </div>

            {error && <p className="text-error text-sm">{error}</p>}

            {isEditing ? (
                <div className="mt-4 flex gap-4">
                    <Button className="flex-1" variant="error" type="button" onClick={handleCancel} disabled={isSubmitting}>
                        Cancel Changes
                    </Button>

                    <Button className="flex-1" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
                    </Button>
                </div>
            ) : (
                <Button className="mt-4" type="button" onClick={handleEdit}>
                    Edit Profile
                </Button>
            )}

            <section className="border-error/30 mt-4 flex w-full flex-col gap-3 rounded-lg border p-4">
                <h2 className="font-serif text-2xl">Deactivate Account</h2>

                <p className="text-muted-background text-sm">
                    Deactivating your account will immediately revoke your access. Your account and personal information will be preserved.
                </p>

                <Button className="w-full" variant="error" type="button" onClick={handleDeactivate} disabled={isDeactivating || isSubmitting}>
                    {isDeactivating ? 'Deactivating Account...' : 'Deactivate Account'}
                </Button>
            </section>
        </form>
    );
}
