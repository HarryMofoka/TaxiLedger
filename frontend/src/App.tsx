import React from 'react';
import { ArrowLeft, CarFront, Lock } from 'lucide-react';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { ToastContainer } from './components/shared/ToastContainer';
import { LedgerProvider, useLedger } from './context/LedgerContext';
import { WalletProvider } from './context/WalletContext';
import { RouterProvider, useRouter } from './lib/router';
import { ActivityPage } from './pages/ActivityPage';
import { AssociationPage } from './pages/AssociationPage';
import { ContributionsPage } from './pages/ContributionsPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { OperatorsPage } from './pages/OperatorsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { VerifyPage } from './pages/VerifyPage';

const AppRoutes: React.FC = () => {
  const { pathname, navigate } = useRouter();
  const { user, setUserRole } = useLedger();

  if (pathname === '/') {
    return <LandingPage />;
  }

  // Standalone public verification experience for Public Visitors (never exposes private dashboard shell)
  if (user.role === 'public' && pathname === '/verify') {
    return (
      <div className="min-h-screen tl-app-backdrop lg:p-4 flex flex-col">
        <div className="flex-1 max-w-5xl w-full mx-auto bg-[#001B18] lg:rounded-[20px] border border-[#1E473D] overflow-hidden flex flex-col shadow-2xl">
          <header className="h-[60px] px-5 border-b border-[#183A32] bg-[#001310] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#B5FF43] to-[#70ECA3] flex items-center justify-center text-[#001B18]">
                <CarFront className="w-4 h-4 stroke-[2.3]" />
              </div>
              <span className="text-[16px] font-bold">
                <span className="text-[#F4F8F5]">Taxi</span>
                <span className="text-[#B5FF43]">Ledger</span>
              </span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] text-[12px] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserRole('admin');
                  navigate('/dashboard');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#B5FF43] text-[#001B18] text-[12px] font-bold cursor-pointer"
              >
                Admin Sign-In Preview
              </button>
            </div>
          </header>

          <main className="flex-1 p-5 sm:p-8">
            <VerifyPage />
          </main>
        </div>
        <ToastContainer />
      </div>
    );
  }

  // Block public visitors from private association routes
  if (user.role === 'public' && pathname !== '/settings') {
    return (
      <div className="min-h-screen bg-[#001B18] flex items-center justify-center p-6">
        <div className="tl-card p-8 max-w-md text-center space-y-3">
          <Lock className="w-8 h-8 text-[#F5CA67] mx-auto" />
          <h2 className="text-[18px] font-bold text-[#F4F8F5]">Private Association Area</h2>
          <p className="text-[13px] text-[#899C95] leading-relaxed">
            Public visitors can access the landing page and independent payment verification, but cannot access private association dashboards or operator records.
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('/verify')}
              className="px-4 py-2 rounded-xl bg-[#B5FF43] text-[#001B18] text-[12.5px] font-bold cursor-pointer"
            >
              Go to Public Verification
            </button>
            <button
              type="button"
              onClick={() => {
                setUserRole('admin');
                navigate('/dashboard');
              }}
              className="px-4 py-2 rounded-xl border border-[#183A32] text-[#F4F8F5] text-[12.5px] font-medium cursor-pointer"
            >
              Switch to Admin Preview
            </button>
          </div>
        </div>
        <ToastContainer />
      </div>
    );
  }

  return (
    <DashboardLayout>
      {pathname === '/dashboard' && <DashboardPage />}
      {pathname === '/operators' && <OperatorsPage />}
      {pathname === '/contributions' && <ContributionsPage />}
      {pathname === '/verify' && <VerifyPage />}
      {pathname === '/reports' && <ReportsPage />}
      {pathname === '/association' && <AssociationPage />}
      {pathname === '/activity' && <ActivityPage />}
      {pathname === '/settings' && <SettingsPage />}
    </DashboardLayout>
  );
};

export function App() {
  return (
    <RouterProvider>
      <WalletProvider>
        <LedgerProvider>
          <AppRoutes />
        </LedgerProvider>
      </WalletProvider>
    </RouterProvider>
  );
}

export default App;
