
import React from 'react';
import { Theme } from '../App';
import { Icon, MoonIcon, SunIcon } from './icons';

interface HeaderProps {
    theme: Theme;
    toggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, toggleTheme }) => {
  return (
    <header className="bg-white dark:bg-carbon-gray-dark border-b border-zinc-200 dark:border-carbon-gray flex items-center justify-end p-4 h-16 flex-shrink-0">
      <div className="flex items-center space-x-4">
        <button onClick={toggleTheme} className="p-2 rounded-full text-zinc-500 dark:text-carbon-white/70 hover:bg-zinc-200 dark:hover:bg-carbon-gray-light transition-colors" aria-label="Toggle theme">
            <Icon className="w-5 h-5">
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </Icon>
        </button>
      </div>
    </header>
  );
};
