import React from 'react';
import { Recycle } from 'lucide-react';

export function Footer({ onNavigate }: { onNavigate: (to: string) => void }) {
  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#0F2E1B] text-[#E2ECE5] border-t border-[#1C492E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <a
              href="/"
              onClick={(e) => go(e, '/')}
              className="inline-flex items-center gap-2.5 text-white font-display font-bold text-xl tracking-tight"
            >
              <span className="w-8 h-8 rounded-lg bg-[#059669] text-[#FACC15] flex items-center justify-center">
                <Recycle className="w-4 h-4" />
              </span>
              <span>Waste to Cash</span>
            </a>
            <p className="text-sm text-[#B8CEC0] max-w-md leading-relaxed">
              Turn Your Recyclable Waste into Real Value. An interactive academic and product
              demonstration platform showcasing circular recycling workflows, transparent sample
              pricing, and simulated cash rewards.
            </p>
            <p className="text-xs text-[#91B09B] border border-[#235235] bg-[#143922] rounded-lg px-3.5 py-2.5 max-w-md">
              Demonstration Notice: All prices, weights, pickups, and wallet payouts on this website
              are simulated locally in your browser. No real payments or physical collections occur.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-[#B8CEC0]">
              <li>
                <a href="/" onClick={(e) => go(e, '/')} className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/sell" onClick={(e) => go(e, '/sell')} className="hover:text-white transition-colors">
                  Sell Waste & Calculator
                </a>
              </li>
              <li>
                <a href="/prices" onClick={(e) => go(e, '/prices')} className="hover:text-white transition-colors">
                  Material Prices
                </a>
              </li>
              <li>
                <a href="/track" onClick={(e) => go(e, '/track')} className="hover:text-white transition-colors">
                  Track Pickup
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => go(e, '/about')} className="hover:text-white transition-colors">
                  About Us & Impact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Demo Portals</h3>
            <ul className="space-y-2.5 text-sm text-[#B8CEC0]">
              <li>
                <a
                  href="/dashboard"
                  onClick={(e) => go(e, '/dashboard')}
                  className="hover:text-white transition-colors"
                >
                  Customer Dashboard
                </a>
              </li>
              <li>
                <a
                  href="/agent"
                  onClick={(e) => go(e, '/agent')}
                  className="hover:text-white transition-colors"
                >
                  Collection Agent View
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => go(e, '/admin')}
                  className="hover:text-white transition-colors"
                >
                  Admin Console (/admin)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1D4A2F] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#91B09B]">
          <p>Waste to Cash — College Project Demonstration Website (Local Browser Storage).</p>
          <p>All currency values shown in INR (₹) are sample rates.</p>
        </div>
      </div>
    </footer>
  );
}
