
import React, { useState } from 'react';
import { Icon, MoonIcon, SunIcon } from './icons';
import { Theme } from '../App';

interface LoginPageProps {
    onLogin: (email: string, password: string) => string | void;
    theme: Theme;
    toggleTheme: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, theme, toggleTheme }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const loginError = onLogin(email, password);
        if (loginError) {
            setError(loginError);
        }
    };

    const inputStyle = "w-full px-4 py-3 bg-zinc-100 dark:bg-carbon-gray-dark border border-zinc-300 dark:border-carbon-gray focus:border-carbon-yellow focus:ring-1 focus:ring-carbon-yellow rounded-lg transition-colors";

    return (
        <div className="flex items-center justify-center min-h-screen bg-zinc-100 dark:bg-carbon-black text-zinc-900 dark:text-carbon-white font-sans relative">
            <div className="absolute top-4 right-4">
                 <button onClick={toggleTheme} className="p-2 rounded-full text-zinc-500 dark:text-carbon-white/70 hover:bg-zinc-200 dark:hover:bg-carbon-gray-light transition-colors" aria-label="Toggle theme">
                    <Icon className="w-5 h-5">
                        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                    </Icon>
                </button>
            </div>
            <div className="w-full max-w-md mx-auto p-8">
                <div className="text-center mb-10">
                    <h1 className="text-5xl font-black text-carbon-yellow tracking-tighter">CARBON</h1>
                    <p className="text-zinc-600 dark:text-carbon-white/70 mt-2">Plataforma de Gestão Automotiva</p>
                </div>

                <div className="bg-white dark:bg-carbon-gray p-8 rounded-2xl shadow-2xl border border-zinc-200 dark:border-carbon-gray-light">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-bold text-zinc-700 dark:text-carbon-white/80 mb-2">
                                E-mail
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputStyle}
                                placeholder="voce@exemplo.com"
                            />
                        </div>

                        <div>
                            <label htmlFor="password"className="block text-sm font-bold text-zinc-700 dark:text-carbon-white/80 mb-2">
                                Senha
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={inputStyle}
                                placeholder="••••••••"
                            />
                        </div>
                        
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-sm font-semibold p-3 rounded-lg text-center">
                                {error}
                            </div>
                        )}

                        <div>
                            <button
                                type="submit"
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-carbon-black bg-carbon-yellow hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400 dark:focus:ring-offset-carbon-gray transition-transform transform hover:scale-105"
                            >
                                Entrar
                            </button>
                        </div>
                    </form>
                    
                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-zinc-300 dark:border-carbon-gray-light" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white dark:bg-carbon-gray text-zinc-500 dark:text-carbon-white/60">
                                Login Rápido (Demo)
                            </span>
                            </div>
                        </div>
                        
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => onLogin('admin@carbonapp.io', 'adminpassword')}
                                className="w-full inline-flex justify-center py-2 px-4 border border-zinc-200 dark:border-carbon-gray-light rounded-md shadow-sm bg-zinc-100 dark:bg-carbon-gray-dark text-sm font-medium text-zinc-700 dark:text-carbon-white/90 hover:bg-zinc-200 dark:hover:bg-carbon-gray focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-yellow dark:focus:ring-offset-carbon-gray"
                            >
                                Entrar como Administrador
                            </button>
                            <button
                                type="button"
                                onClick={() => onLogin('alice@example.com', 'password123')}
                                className="w-full inline-flex justify-center py-2 px-4 border border-zinc-200 dark:border-carbon-gray-light rounded-md shadow-sm bg-zinc-100 dark:bg-carbon-gray-dark text-sm font-medium text-zinc-700 dark:text-carbon-white/90 hover:bg-zinc-200 dark:hover:bg-carbon-gray focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-yellow dark:focus:ring-offset-carbon-gray"
                            >
                                Entrar como Cliente (Alice)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
