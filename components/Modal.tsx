
import React, { useEffect } from 'react';
import { XIcon, Icon } from './icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-carbon-gray-dark rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-zinc-200 dark:border-carbon-gray"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-carbon-gray">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-zinc-600 dark:text-carbon-white/70 hover:bg-zinc-200 dark:hover:bg-carbon-gray-light hover:text-zinc-900 dark:hover:text-carbon-white transition-colors"
            aria-label="Fechar modal"
          >
            <Icon className="w-5 h-5"><XIcon /></Icon>
          </button>
        </header>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
