'use client';

import Link from 'next/link';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const TextField = ({ label = '', htmlFor = '', helper = '', togglePassword = false, className = '', type = 'text', ...props }) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const inputType = togglePassword ? (isPasswordVisible ? 'text' : 'password') : type;

    function handleTogglePassword() {
        setIsPasswordVisible(!isPasswordVisible);
    }

    return (
        <div className="flex flex-col gap-2">
            {label && <label htmlFor={htmlFor}>{label}</label>}

            <div className="relative">
                <input
                    id={htmlFor}
                    className={`bg-surface border-border placeholder:text-muted-background focus:border-primary disabled:bg-background disabled:border-t-border w-full rounded-md border px-4 py-2 transition outline-none disabled:rounded-none disabled:border-transparent ${togglePassword ? 'pr-14' : ''} ${className}`}
                    name={htmlFor}
                    type={inputType}
                    {...props}
                />

                {togglePassword && (
                    <button className="text-muted-background hover:text-primary absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer transition" type="button" onClick={handleTogglePassword}>
                        {isPasswordVisible ? <EyeOff /> : <Eye />}
                    </button>
                )}
            </div>

            {helper && (
                <Link href="/auth/reset" className="text-primary hover:text-primary-hover cursor-pointer self-end text-sm transition">
                    {helper}
                </Link>
            )}
        </div>
    );
};

export default TextField;
