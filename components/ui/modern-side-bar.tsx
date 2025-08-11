
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard,
  Calendar,
  ClipboardList,
  Users,
  Sparkles,
  Package,
  TrendingUp,
  Settings,
  LogOut, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Crown,
  Calculator,
} from 'lucide-react';

import type { View, LoggedInUser, FinanceSubView } from '../../App';

interface NavigationItem {
  id: View;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  subView?: FinanceSubView;
}

const navigationItems: NavigationItem[] = [
  { id: 'dashboard', name: 'Painel', icon: LayoutDashboard },
  { id: 'appointments', name: 'Agendamentos', icon: Calendar },
  { id: 'orders', name: 'Ordens de Serviço', icon: ClipboardList },
  { id: 'clients', name: 'Clientes', icon: Users },
  { id: 'services', name: 'Serviços', icon: Sparkles },
  { id: 'subscriptions', name: 'Assinaturas', icon: Crown },
  { id: 'stock', name: 'Estoque', icon: Package },
  { id: 'finance', name: 'Financeiro', icon: TrendingUp, subView: 'overview' },
  { id: 'finance', name: 'Precificação', icon: Calculator, subView: 'pricing' },
  { id: 'settings', name: 'Configurações', icon: Settings },
];

interface SidebarProps {
  className?: string;
  currentView: View;
  setCurrentView: (view: View, subView?: FinanceSubView) => void;
  user: LoggedInUser;
  onLogout: () => void;
}

export function Sidebar({ className = "", currentView, setCurrentView, user, onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Auto-open sidebar on desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
        setIsCollapsed(false); // Mobile should not be collapsed
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const handleItemClick = (itemId: View, subView?: FinanceSubView) => {
    setCurrentView(itemId, subView);
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };
  
  const handleLogoutClick = () => {
      onLogout();
      if (window.innerWidth < 768) {
        setIsOpen(false);
      }
  }

  const userInitials = user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-carbon-gray shadow-md border border-zinc-200 dark:border-carbon-gray-light md:hidden hover:bg-zinc-100 dark:hover:bg-carbon-gray-light transition-all duration-200"
        aria-label="Toggle sidebar"
      >
        {isOpen ? 
          <X className="h-6 w-6 text-zinc-600 dark:text-carbon-white" /> : 
          <Menu className="h-6 w-6 text-zinc-600 dark:text-carbon-white" />
        }
      </button>

      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300" 
          onClick={toggleSidebar} 
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          flex-shrink-0
          fixed top-0 left-0 h-full bg-white dark:bg-carbon-black border-r border-zinc-200 dark:border-carbon-gray z-40 transition-all duration-300 ease-in-out flex flex-col
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          ${isCollapsed ? "w-[72px]" : "w-64"}
          md:translate-x-0 md:static md:z-auto
          ${className}
        `}
      >
        {/* Header with logo and collapse button */}
        <div className={`flex items-center justify-between p-4 border-b border-zinc-200 dark:border-carbon-gray h-16 ${isCollapsed ? 'px-4' : 'px-5'}`}>
          {!isCollapsed && (
            <h1 className="text-2xl font-black text-carbon-yellow tracking-tighter">CARBON</h1>
          )}

          {isCollapsed && (
             <div className="w-9 h-9 bg-carbon-yellow rounded-lg flex items-center justify-center mx-auto shadow-sm">
                <span className="text-carbon-black font-black text-lg">C</span>
            </div>
          )}

          {/* Desktop collapse button */}
          <button
            onClick={toggleCollapse}
            className="hidden md:flex p-1.5 rounded-md text-zinc-500 dark:text-carbon-white/70 hover:bg-zinc-100 dark:hover:bg-carbon-gray-light transition-all duration-200"
            aria-label={isCollapsed ? "Expandir sidebar" : "Recolher sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {navigationItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = currentView === item.id && (item.name !== 'Precificação');

              // A specific check for the 'Precificação' item to distinguish it
              if (item.name === 'Precificação' && currentView !== 'finance') {
                 //This is not active, but we don't need to do anything special here.
              }


              return (
                <li key={`${item.id}-${index}`}>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); handleItemClick(item.id, item.subView); }}
                    className={`
                      w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200 group relative
                      ${currentView === item.id && (item.subView === 'overview' || !item.subView) ? "bg-carbon-yellow text-carbon-black font-bold" : currentView === item.id && item.subView === 'pricing' ? "bg-carbon-yellow text-carbon-black font-bold" : "text-zinc-600 dark:text-carbon-white/80 hover:bg-zinc-100 dark:hover:bg-carbon-gray hover:text-zinc-900 dark:hover:text-carbon-white"}
                      ${isActive && item.name === 'Financeiro' ? 'bg-carbon-yellow text-carbon-black font-bold' : ''}
                      ${isCollapsed ? "justify-center" : ""}
                    `}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <Icon
                      className="h-5 w-5 flex-shrink-0"
                    />
                    
                    {!isCollapsed && (
                      <span className="text-sm">{item.name}</span>
                    )}

                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 px-2 py-1 bg-zinc-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                        {item.name}
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-1.5 h-1.5 bg-zinc-800 rotate-45" />
                      </div>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom section with profile and logout */}
        <div className="mt-auto border-t border-zinc-200 dark:border-carbon-gray">
          {/* Profile Section */}
          <div className={`${isCollapsed ? 'py-3' : 'p-3'}`}>
            {!isCollapsed ? (
              <div className="flex items-center px-2 py-2">
                <div className="w-9 h-9 bg-zinc-200 dark:bg-carbon-gray-light rounded-full flex items-center justify-center">
                  <span className="text-zinc-800 dark:text-carbon-white font-medium text-sm">{userInitials}</span>
                </div>
                <div className="flex-1 min-w-0 ml-3">
                  <p className="text-sm font-semibold text-zinc-800 dark:text-carbon-white truncate">{user.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-carbon-white/60 truncate">{user.email}</p>
                </div>
              </div>
            ) : (
              <div className="flex justify-center relative group">
                <div className="w-9 h-9 bg-zinc-200 dark:bg-carbon-gray-light rounded-full flex items-center justify-center">
                  <span className="text-zinc-800 dark:text-carbon-white font-medium text-sm">{userInitials}</span>
                </div>
                 <div className="absolute left-full ml-3 px-2 py-1 bg-zinc-800 text-white text-xs rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                    {user.name}
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-1.5 h-1.5 bg-zinc-800 rotate-45" />
                  </div>
              </div>
            )}
          </div>
          
          {/* Logout Button */}
          <div className="p-2 border-t border-zinc-200 dark:border-carbon-gray">
            <button
              onClick={handleLogoutClick}
              className={`
                w-full flex items-center rounded-lg text-left transition-all duration-200 group
                text-red-500 hover:bg-red-500/10 hover:text-red-500
                ${isCollapsed ? "justify-center p-2.5" : "space-x-3 px-3 py-2"}
              `}
              title={isCollapsed ? "Sair" : undefined}
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="text-sm font-semibold">Sair</span>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
