
import React from 'react';
import { Icon, DashboardIcon, StockIcon, ServiceIcon, FinanceIcon, SettingsIcon, CalendarIcon, ClipboardListIcon, UsersIcon } from './icons';
import type { View } from '../App';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Painel', icon: DashboardIcon },
  { id: 'appointments', label: 'Agendamentos', icon: CalendarIcon },
  { id: 'orders', label: 'Ordens de Serviço', icon: ClipboardListIcon },
  { id: 'clients', label: 'Clientes', icon: UsersIcon },
  { id: 'services', label: 'Serviços', icon: ServiceIcon },
  { id: 'stock', label: 'Estoque', icon: StockIcon },
  { id: 'finance', label: 'Financeiro', icon: FinanceIcon },
  { id: 'settings', label: 'Configurações', icon: SettingsIcon },
] as const;


export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  return (
    <aside className="w-64 bg-black dark:bg-carbon-black flex-shrink-0 flex flex-col border-r border-zinc-800 dark:border-carbon-gray">
      <div className="h-16 flex items-center justify-center border-b border-zinc-800 dark:border-carbon-gray">
        <h1 className="text-2xl font-black text-carbon-yellow tracking-tighter">CARBON</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map(item => (
          <a
            key={item.id}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setCurrentView(item.id);
            }}
            className={`flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200 ${
              currentView === item.id
                ? 'bg-carbon-yellow text-carbon-black font-bold'
                : 'text-carbon-white/80 hover:bg-carbon-gray hover:text-carbon-white'
            }`}
          >
            <Icon className="mr-4 h-5 w-5"><item.icon /></Icon>
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-zinc-800 dark:border-carbon-gray">
        <p className="text-xs text-carbon-white/50">Carbon App v5.0</p>
      </div>
    </aside>
  );
};
