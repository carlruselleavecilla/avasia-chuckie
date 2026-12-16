import { Lora, Inter } from 'next/font/google';
import './globals.css';

import { UserProvider } from '@/app/context/UserContext';

const lora = Lora({
    variable: '--font-lora',
    subsets: ['latin'],
});

const inter = Inter({
    variable: '--font-inter',
    subsets: ['latin'],
});

export const metadata = {
    title: 'Avasia',
    description: 'OJT Training Module',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${lora.variable} ${inter.variable} h-full antialiased`}>
            <body className="flex min-h-full flex-col">
                <UserProvider>{children}</UserProvider>
            </body>
        </html>
    );
}
