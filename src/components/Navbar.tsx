import React, { useState } from 'react';
import { Menu, Recycle, X } from 'lucide-react';
import { AppRoute } from '../hooks/useRouter';

interface NavbarProps {
  currentPath: AppRoute;
  onNavigate: (to: string) => void;
}

const NAV_ITEMS: { label: string; href: AppRoute }[] = [
  { label: 'Home', href: '/' },
  { label: 'Sell Waste', href: '/sell' },
  { label: 'Material Prices', href: '/prices' },
  { label: 'Track Pickup', href: '/track' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'About Us', href: '/about' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (e: React.MouseEvent, to: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(to);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E3ECE5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="inline-flex items-center gap-2.5 text-[#14532D] font-display font-bold text-xl tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] rounded-md px-1"
        >
          <span className="w-8 h-8 rounded-lg bg-[#14532D] text-[#FACC15] flex items-center justify-center shrink-0">
            <Recycle className="w-4 h-4" />
          </span>
          <span>Waste to Cash</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPath === item.href ||
              (item.href === '/dashboard' && (currentPath === '/admin' || currentPath === '/agent'));
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNav(e, item.href)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] rounded-sm ${
                  isActive
                    ? 'text-[#14532D] border-[#059669] font-semibold'
                    : 'text-[#4B5E52] border-transparent hover:text-[#14532D] hover:border-[#BBF7D0]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/admin"
            onClick={(e) => handleNav(e, '/admin')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
          >
            Admin Demo
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCE7DF] text-[#14532D] hover:bg-[#F1F6F2] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E3ECE5] bg-white px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNav(e, item.href)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#ECFDF5] text-[#14532D] font-semibold'
                    : 'text-[#374B3E] hover:bg-[#F4F8F5]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <div className="pt-2 border-t border-[#E3ECE5] flex flex-col gap-2">
            <a
              href="/admin"
              onClick={(e) => handleNav(e, '/admin')}
              className="block text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534]"
            >
              Admin Demo Console
            </a>
            <a
              href="/agent"
              onClick={(e) => handleNav(e, '/agent')}
              className="block text-center px-4 py-2.5 rounded-lg text-sm font-semibold border border-[#D4E2D8] text-[#14532D] hover:bg-[#F4F8F5]"
            >
              Agent Simulation View
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
