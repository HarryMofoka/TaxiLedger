import React from 'react';
import { ArrowLeft, CarFront, Loader2 } from 'lucide-react';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { ToastContainer } from './components/shared/ToastContainer';
import { AuthProvider, useAuth } from './context/AuthContext';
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
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { VerifyPage } from './pages/VerifyPage';

const AppRoutes: React.FC = () => {
  const { pathname, navigate } = useRouter();
  const { authUser, isLoading } = useAuth();
  const { user } = useLedger();

  if (pathname === '/') {
    return <LandingPage />;
  }

  if (pathname === '/signin') {
    return <SignInPage />;
  }

  if (pathname === '/signup') {
    return <SignUpPage />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[#001B18] flex flex-col items-center justify-center gap-3 text-[#F4F8F5]">
        <Loader2 className="w-7 h-7 text-[#B5FF43] animate-spin" />
        <p className="text-[13.5px] text-[#899C95]">Loading your TaxiLedger session...</p>
      </div>
    );
  }

  // Standalone full-screen public verification experience when unauthenticated
  if ((!authUser || user.role === 'public') && pathname === '/verify') {
    return (
      <div className="min-h-screen w-full bg-[#001B18] flex flex-col">
        <header className="h-[64px] px-6 lg:px-10 border-b border-[#183A32] bg-[#001310] flex items-center justify-between gap-3 shrink-0">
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] text-[12.5px] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </button>
            <button
              type="button"
              onClick={() => navigate('/signin')}
              className="px-3.5 py-2 rounded-xl border border-[#1E473D] bg-[#061F1C] hover:bg-[#0B2924] text-[#F4F8F5] text-[12.5px] font-semibold cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[12.5px] font-bold cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10 w-full">
          <VerifyPage />
        </main>
        <ToastContainer />
      </div>
    );
  }

  // Protected Association & Taxi Operator routes require real Supabase authentication
  if (!authUser) {
    return <SignInPage />;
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
      <AuthProvider>
        <WalletProvider>
          <LedgerProvider>
            <AppRoutes />
          </LedgerProvider>
        </WalletProvider>
      </AuthProvider>
    </RouterProvider>
  );
}

export default App;
