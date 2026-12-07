import React from 'react';
import { AlertTriangle, ShieldAlert, Truck, User, UserCog } from 'lucide-react';
import { useWasteStore } from '../store/WasteStoreContext';
import { DemoRole } from '../types/waste';

interface RoleSwitcherBarProps {
  currentRouteRole: DemoRole;
  onNavigate: (to: string) => void;
}

const ROLE_CONFIG: { id: DemoRole; label: string; route: string; icon: React.ReactNode }[] = [
  { id: 'customer', label: 'Customer View', route: '/dashboard', icon: <User className="w-4 h-4" /> },
  { id: 'agent', label: 'Agent View', route: '/agent', icon: <Truck className="w-4 h-4" /> },
  { id: 'admin', label: 'Admin View', route: '/admin', icon: <UserCog className="w-4 h-4" /> },
];

export function RoleSwitcherBar({ currentRouteRole, onNavigate }: RoleSwitcherBarProps) {
  const { setActiveRole } = useWasteStore();

  const handleSelect = (role: DemoRole, route: string) => {
    setActiveRole(role);
    onNavigate(route);
  };

  return (
    <div className="bg-[#FEFCE8] border border-[#FDE047] rounded-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#FACC15] text-[#422006] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#713F12]">
            <span className="font-mono-tabular tracking-wide">DEMO MODE</span>
            <span aria-hidden="true">·</span>
            <span>Interactive Role Switcher</span>
          </div>
          <p className="text-xs text-[#713F12] leading-relaxed flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
            <span>
              For college demonstration only. This switcher is not secure authentication and must
              not protect real personal or financial data.
            </span>
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Switch demo role view"
        className="inline-flex items-center p-1 bg-white border border-[#E6DFB5] rounded-lg self-start lg:self-auto shrink-0"
      >
        {ROLE_CONFIG.map((role) => {
          const active = currentRouteRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => handleSelect(role.id, role.route)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#14532D] text-white'
                  : 'text-[#3F5347] hover:bg-[#F3F7F4] hover:text-[#14532D]'
              }`}
            >
              {role.icon}
              <span>{role.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
