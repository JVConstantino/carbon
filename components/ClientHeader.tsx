import React from 'react';
import { Theme } from '../App';
import { Icon, MoonIcon, SunIcon, LogoutIcon } from './icons';

interface ClientHeaderProps {
    theme: Theme;
    toggleTheme: () => void;
    customerName: string;
    onLogout: () => void;
}

export const ClientHeader: React.FC<ClientHeaderProps> = ({ theme, toggleTheme, customerName, onLogout }) => {
  return (
    <header className="bg-white dark:bg-carbon-gray-dark border-b border-zinc-200 dark:border-carbon-gray flex items-center justify-between p-4 h-16 flex-shrink-0">
      <div />
      <div className="flex items-center space-x-4">
        <button onClick={toggleTheme} className="p-2 rounded-full text-zinc-500 dark:text-carbon-white/70 hover:bg-zinc-200 dark:hover:bg-carbon-gray-light transition-colors" aria-label="Toggle theme">
            <Icon className="w-5 h-5">
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </Icon>
        </button>
        <button onClick={onLogout} className="p-2 rounded-full text-zinc-500 dark:text-carbon-white/70 hover:bg-zinc-200 dark:hover:bg-carbon-gray-light transition-colors" aria-label="Logout">
            <Icon className="w-5 h-5"><LogoutIcon /></Icon>
        </button>
        <div className="flex items-center space-x-3">
            <div className="text-right">
                <p className="font-semibold text-sm">{customerName}</p>
                <p className="text-xs text-zinc-500 dark:text-carbon-white/60">Cliente</p>
            </div>
          <div
            className="h-9 w-9 rounded-full bg-carbon-yellow text-carbon-black flex items-center justify-center font-bold text-lg"
          >
            {customerName.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
};