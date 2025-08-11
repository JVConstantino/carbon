import React from 'react';
import { UserRole } from '../types';

interface RoleSwitcherProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ currentRole, setRole }) => {
  return (
    <div className="fixed top-4 right-1/2 translate-x-1/2 bg-black/80 backdrop-blur-sm text-white p-1.5 rounded-lg flex items-center gap-1 z-[100] shadow-2xl border border-carbon-gray">
      <button
        onClick={() => setRole(UserRole.OWNER)}
        className={`px-3 py-1.5 text-sm font-bold rounded-md transition-colors ${currentRole === UserRole.OWNER ? 'bg-carbon-yellow text-carbon-black' : 'hover:bg-carbon-gray'}`}
      >
        Visão do Admin
      </button>
      <button
        onClick={() => setRole(UserRole.CUSTOMER)}
        className={`px-3 py-1.5 text-sm font-bold rounded-md transition-colors ${currentRole === UserRole.CUSTOMER ? 'bg-carbon-yellow text-carbon-black' : 'hover:bg-carbon-gray'}`}
      >
        Visão do Cliente
      </button>
    </div>
  );
};
