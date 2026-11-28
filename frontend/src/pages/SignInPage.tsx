import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CarFront,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ToastContainer } from '../components/shared/ToastContainer';
import { AccountType, useAuth } from '../context/AuthContext';
import { useLedger } from '../context/LedgerContext';
import { useRouter } from '../lib/router';

export const SignInPage: React.FC = () => {
  const { signIn, isConfigured } = useAuth();
  const { addToast } = useLedger();
  const { navigate, queryParams } = useRouter();

  const [selectedPortal, setSelectedPortal] = useState<AccountType>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const returnTo = queryParams.get('redirect') || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (!res.ok) {
        setError(res.error || 'Sign in failed. Verify your email and password.');
        return;
      }
      addToast({
        variant: 'success',
        title: 'Signed in to TaxiLedger',
        description: 'Your authenticated association workspace is ready.',
      });
      navigate(returnTo);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#001B18] text-[#F4F8F5] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Full-Height Brand & Role Information Panel */}
      <div className="lg:col-span-5 xl:col-span-5 bg-[#001310] border-b lg:border-b-0 lg:border-r border-[#183A32] p-8 sm:p-12 xl:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#B5FF43]/8 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#70ECA3]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B5FF43] to-[#70ECA3] flex items-center justify-center text-[#001B18]">
              <CarFront className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div className="text-left">
              <div className="text-[18px] font-bold tracking-tight leading-none">
                <span className="text-[#F4F8F5]">Taxi</span>
                <span className="text-[#B5FF43]">Ledger</span>
              </div>
              <div className="text-[10px] text-[#6A837B] tracking-widest uppercase mt-0.5">
                Avalanche Fuji · 43113
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-[12.5px] text-[#899C95] hover:text-[#F4F8F5] transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </button>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#061F1C] border border-[#1E473D] text-[#70ECA3] text-[11.5px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B5FF43]" />
            Verified South African Taxi Association Portal
          </div>

          <h1 className="text-[32px] sm:text-[38px] font-extrabold tracking-tight leading-[1.12] text-[#F4F8F5]">
            Transparent contribution records for every{' '}
            <span className="text-[#B5FF43]">association</span> and{' '}
            <span className="text-[#70ECA3]">operator</span>.
          </h1>

          <p className="text-[14.5px] text-[#899C95] leading-relaxed max-w-md">
            Sign in with your verified Supabase account. Access permissions are enforced at the
            database level so associations and taxi operators only see authorised records.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#061F1C] border border-[#183A32] space-y-1.5">
              <Building2 className="w-4.5 h-4.5 text-[#B5FF43]" />
              <div className="text-[13px] font-semibold text-[#F4F8F5]">Association Admin</div>
              <p className="text-[11.5px] text-[#899C95] leading-snug">
                Manage registered operators, record contributions, and export ZAR reports.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#061F1C] border border-[#183A32] space-y-1.5">
              <Users className="w-4.5 h-4.5 text-[#70ECA3]" />
              <div className="text-[13px] font-semibold text-[#F4F8F5]">Taxi Operator</div>
              <p className="text-[11.5px] text-[#899C95] leading-snug">
                View your personal payment history and verify every contribution reference.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3 pt-6 border-t border-[#183A32] text-[12px] text-[#899C95]">
          <span>Need to verify a receipt without an account?</span>
          <button
            type="button"
            onClick={() => navigate('/verify')}
            className="text-[#B5FF43] hover:underline font-semibold cursor-pointer shrink-0"
          >
            Public Verify →
          </button>
        </div>
      </div>

      {/* Right Full-Height Sign-In Workspace (Full-Size, No Floating Card) */}
      <div className="lg:col-span-7 xl:col-span-7 bg-[#001B18] p-8 sm:p-12 xl:p-20 flex flex-col justify-center">
        <div className="w-full max-w-xl mx-auto space-y-7">
          <div>
            <h2 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#F4F8F5]">
              Sign in to TaxiLedger
            </h2>
            <p className="mt-1.5 text-[14px] text-[#899C95]">
              Select your portal role and sign in with your registered email and password.
            </p>
          </div>

          {/* Account Role Selector */}
          <div className="grid grid-cols-2 gap-3" role="tablist" aria-label="Account type">
            <button
              type="button"
              role="tab"
              aria-selected={selectedPortal === 'admin'}
              onClick={() => setSelectedPortal('admin')}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center gap-3 ${
                selectedPortal === 'admin'
                  ? 'bg-[#0B2924] border-[#B5FF43] text-[#F4F8F5]'
                  : 'bg-[#061F1C] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedPortal === 'admin'
                    ? 'bg-[#B5FF43]/15 text-[#B5FF43]'
                    : 'bg-[#001310] text-[#70ECA3]'
                }`}
              >
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13.5px] font-semibold">Association</div>
                <div className="text-[11.5px] text-[#899C95]">Admin & Treasury</div>
              </div>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={selectedPortal === 'operator'}
              onClick={() => setSelectedPortal('operator')}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center gap-3 ${
                selectedPortal === 'operator'
                  ? 'bg-[#0B2924] border-[#B5FF43] text-[#F4F8F5]'
                  : 'bg-[#061F1C] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedPortal === 'operator'
                    ? 'bg-[#B5FF43]/15 text-[#B5FF43]'
                    : 'bg-[#001310] text-[#70ECA3]'
                }`}
              >
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13.5px] font-semibold">Taxi Operator</div>
                <div className="text-[11.5px] text-[#899C95]">Member Ledger</div>
              </div>
            </button>
          </div>

          {!isConfigured && (
            <div className="rounded-xl p-4 bg-[#F5CA67]/10 border border-[#F5CA67]/30 text-[12.5px] text-[#F5CA67] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Supabase environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) are not configured yet.
              </span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-medium text-[#C6DBD3]">Email Address</span>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6A837B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    selectedPortal === 'admin'
                      ? 'treasury@association.org.za'
                      : 'operator@example.co.za'
                  }
                  className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] pl-10 pr-4 py-3 text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                />
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-medium text-[#C6DBD3]">Password</span>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6A837B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] pl-10 pr-11 py-3 text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#899C95] hover:text-[#F4F8F5] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {error && (
              <div className="rounded-xl p-3.5 bg-[#F27676]/12 border border-[#F27676]/30 text-[12.5px] text-[#F27676] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] disabled:opacity-60 text-[#001B18] text-[14px] font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Signing in...'
                  : selectedPortal === 'admin'
                    ? 'Sign In to Association Dashboard'
                    : 'Sign In to Operator Ledger'}
              </span>
              <ArrowRight className="w-4 h-4 stroke-[2.3]" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#183A32] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-[#899C95]">
            <span>New to TaxiLedger?</span>
            <button
              type="button"
              onClick={() => navigate(`/signup?role=${selectedPortal}`)}
              className="text-[#B5FF43] hover:underline font-semibold cursor-pointer text-left sm:text-right"
            >
              Create an Association or Taxi Operator account →
            </button>
          </div>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};
