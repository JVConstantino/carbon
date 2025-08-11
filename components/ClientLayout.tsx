import React from 'react';
import { ClientSidebar, ClientView } from './ClientSidebar';
import { ClientHeader } from './ClientHeader';
import { Theme } from '../App';
import { Customer } from '../types';

interface ClientLayoutProps {
  children: React.ReactNode;
  theme: Theme;
  toggleTheme: () => void;
  customer: Customer;
  currentView: ClientView;
  setCurrentView: (view: ClientView) => void;
  onLogout: () => void;
}

export const ClientLayout: React.FC<ClientLayoutProps> = ({
  children,
  theme,
  toggleTheme,
  customer,
  currentView,
  setCurrentView,
  onLogout
}) => {
  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-carbon-black font-sans">
      <ClientSidebar currentView={currentView} setCurrentView={setCurrentView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <ClientHeader theme={theme} toggleTheme={toggleTheme} customerName={customer.name} onLogout={onLogout} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white dark:bg-carbon-gray-dark p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};