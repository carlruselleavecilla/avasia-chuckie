'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const UserContext = createContext(null);

export function UserProvider({ children }) {
    const [isInitialized, setIsInitialized] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        async function fetchUser() {
            const token = localStorage.getItem('token');

            if (!token) {
                setIsInitialized(true);
                return;
            }

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/user/me`, {
                    method: 'GET',
                    headers: { Authorization: `Bearer ${token}` },
                });

                const data = await response.json();

                if (!response.ok) {
                    return;
                }

                setUser(data);
            } catch (error) {
                console.error(error);
            } finally {
                setIsInitialized(true);
            }
        }

        fetchUser();
    }, []);

    return <UserContext.Provider value={{ user, setUser, isInitialized }}>{children}</UserContext.Provider>;
}

export function useUser() {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error('useUser must be used within a UserProvider.');
    }

    return context;
}
