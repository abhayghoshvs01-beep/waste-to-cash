import React from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { useAppRouter } from './hooks/useRouter';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AgentDashboardPage } from './pages/AgentDashboardPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { HomePage } from './pages/HomePage';
import { PricesPage } from './pages/PricesPage';
import { SellWastePage } from './pages/SellWastePage';
import { TrackPickupPage } from './pages/TrackPickupPage';
import { WasteStoreProvider } from './store/WasteStoreContext';

function WasteToCashAppShell() {
  const { pathname, searchParams, navigate } = useAppRouter();

  const renderPage = () => {
    switch (pathname) {
      case '/sell':
        return (
          <SellWastePage
            preselectedMaterialId={searchParams.get('material')}
            onNavigate={navigate}
          />
        );
      case '/prices':
        return <PricesPage onNavigate={navigate} />;
      case '/track':
        return (
          <TrackPickupPage
            initialBookingId={searchParams.get('id')}
            onNavigate={navigate}
          />
        );
      case '/dashboard':
        return <CustomerDashboardPage onNavigate={navigate} />;
      case '/agent':
        return <AgentDashboardPage onNavigate={navigate} />;
      case '/admin':
        return <AdminDashboardPage onNavigate={navigate} />;
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/':
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] text-[#111C15]">
      <Navbar currentPath={pathname} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <WasteStoreProvider>
      <WasteToCashAppShell />
    </WasteStoreProvider>
  );
}
