import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CarFront,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ToastContainer } from '../components/shared/ToastContainer';
import { AccountType, useAuth } from '../context/AuthContext';
import { useLedger } from '../context/LedgerContext';
import { useRouter } from '../lib/router';

export const SignUpPage: React.FC = () => {
  const { signUp, directory, refreshDirectory } = useAuth();
  const { addToast } = useLedger();
  const { navigate, queryParams } = useRouter();

  const initialRole: AccountType =
    queryParams.get('role') === 'operator' ? 'operator' : 'admin';

  const [accountType, setAccountType] = useState<AccountType>(initialRole);
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Association Admin fields
  const [associationName, setAssociationName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [region, setRegion] = useState('Gauteng, South Africa');

  // Taxi Operator fields
  const [associationId, setAssociationId] = useState('');
  const [operatorCode, setOperatorCode] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');
  const [route, setRoute] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  useEffect(() => {
    void refreshDirectory();
  }, [refreshDirectory]);

  useEffect(() => {
    if (!associationId && directory.length > 0) {
      setAssociationId(directory[0].id);
    }
  }, [associationId, directory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !contactNumber.trim()) {
      setError('Full name, contact number, and email address are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (accountType === 'admin' && !associationName.trim()) {
      setError('Enter your taxi association name.');
      return;
    }
    if (accountType === 'operator' && !associationId) {
      setError('Select the taxi association you belong to.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        accountType === 'admin'
          ? await signUp({
              accountType: 'admin',
              email,
              password,
              fullName,
              contactNumber,
              associationName,
              registrationNumber,
              region,
            })
          : await signUp({
              accountType: 'operator',
              email,
              password,
              fullName,
              contactNumber,
              associationId,
              operatorCode,
              vehicleReg,
              route,
            });

      if (!res.ok) {
        setError(res.error || 'Could not create account.');
        return;
      }

      if (res.needsEmailConfirmation) {
        setConfirmationEmail(email.trim());
        addToast({
          variant: 'success',
          title: 'Account created — verify your email',
          description: `Check ${email.trim()} to confirm your account before signing in.`,
        });
        return;
      }

      addToast({
        variant: 'success',
        title:
          accountType === 'admin'
            ? 'Association account created'
            : 'Taxi Operator account created',
        description: 'Your Supabase profile and permissions are active.',
      });
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#001B18] text-[#F4F8F5] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Full-Height Information Column */}
      <div className="lg:col-span-5 bg-[#001310] border-b lg:border-b-0 lg:border-r border-[#183A32] p-8 sm:p-12 xl:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#B5FF43]/8 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 text-[12.5px] text-[#899C95] hover:text-[#F4F8F5] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </button>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#061F1C] border border-[#1E473D] text-[#70ECA3] text-[11.5px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B5FF43]" />
            Row-Level Security Enforced on Supabase
          </div>

          <h1 className="text-[32px] sm:text-[38px] font-extrabold tracking-tight leading-[1.12]">
            {accountType === 'admin' ? (
              <>
                Onboard your <span className="text-[#B5FF43]">Taxi Association</span>
              </>
            ) : (
              <>
                Register as a <span className="text-[#B5FF43]">Taxi Operator</span>
              </>
            )}
          </h1>

          <p className="text-[14.5px] text-[#899C95] leading-relaxed max-w-md">
            {accountType === 'admin'
              ? 'Create a dedicated tenant for your association with isolated operator records, contribution logging, reporting, and Avalanche Fuji verification.'
              : 'Link your operator account to your registered taxi association to access your personal contribution ledger and independently verify payment receipts.'}
          </p>

          <ul className="space-y-3 text-[13px] text-[#C6DBD3]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#B5FF43] shrink-0 mt-0.5" />
              <span>Personal contact details remain strictly off-chain and private to your association.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#B5FF43] shrink-0 mt-0.5" />
              <span>Roles are assigned in Postgres with strict tenant isolation — operators cannot modify other members&apos; records.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#B5FF43] shrink-0 mt-0.5" />
              <span>Every confirmed blockchain receipt is independently verifiable on Avalanche Fuji.</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3 pt-6 border-t border-[#183A32] text-[12px] text-[#899C95]">
          <span>Already registered?</span>
          <button
            type="button"
            onClick={() => navigate('/signin')}
            className="text-[#B5FF43] hover:underline font-semibold cursor-pointer"
          >
            Sign in →
          </button>
        </div>
      </div>

      {/* Right Full-Height Sign-Up Form Workspace (Full-Size, No Floating Card) */}
      <div className="lg:col-span-7 bg-[#001B18] p-8 sm:p-12 xl:p-16 flex flex-col justify-center overflow-y-auto">
        {confirmationEmail ? (
          <div className="w-full max-w-xl mx-auto space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#63E99B]/15 border border-[#63E99B]/35 flex items-center justify-center text-[#63E99B]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-[28px] font-bold text-[#F4F8F5]">Confirm your email address</h2>
            <p className="text-[14px] text-[#C6DBD3] leading-relaxed">
              Your {accountType === 'admin' ? 'Association Administrator' : 'Taxi Operator'} profile has been provisioned in Supabase. Open the confirmation link sent to{' '}
              <strong className="text-[#B5FF43]">{confirmationEmail}</strong>, then sign in below.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/signin')}
                className="px-6 py-3 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[13.5px] font-bold cursor-pointer"
              >
                Proceed to Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/verify')}
                className="px-5 py-3 rounded-xl border border-[#183A32] text-[#F4F8F5] hover:bg-[#061F1C] text-[13.5px] font-medium cursor-pointer"
              >
                Verify a Receipt
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-2xl mx-auto space-y-6">
            <div>
              <h2 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#F4F8F5]">
                Create your TaxiLedger account
              </h2>
              <p className="mt-1 text-[14px] text-[#899C95]">
                Choose whether you are registering a taxi association or signing up as a taxi operator.
              </p>
            </div>

            {/* Account Type Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="Registration role">
              <button
                type="button"
                role="tab"
                aria-selected={accountType === 'admin'}
                onClick={() => {
                  setAccountType('admin');
                  setError(null);
                }}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center gap-3 ${
                  accountType === 'admin'
                    ? 'bg-[#0B2924] border-[#B5FF43] text-[#F4F8F5]'
                    : 'bg-[#061F1C] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    accountType === 'admin'
                      ? 'bg-[#B5FF43]/15 text-[#B5FF43]'
                      : 'bg-[#001310] text-[#70ECA3]'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[13.5px] font-semibold">Taxi Association</div>
                  <div className="text-[11.5px] text-[#899C95]">Register an association & admin</div>
                </div>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={accountType === 'operator'}
                onClick={() => {
                  setAccountType('operator');
                  setError(null);
                }}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center gap-3 ${
                  accountType === 'operator'
                    ? 'bg-[#0B2924] border-[#B5FF43] text-[#F4F8F5]'
                    : 'bg-[#061F1C] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    accountType === 'operator'
                      ? 'bg-[#B5FF43]/15 text-[#B5FF43]'
                      : 'bg-[#001310] text-[#70ECA3]'
                  }`}
                >
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[13.5px] font-semibold">Taxi Operator</div>
                  <div className="text-[11.5px] text-[#899C95]">Join an existing association</div>
                </div>
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {/* Role-Specific Fields */}
              {accountType === 'admin' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">
                      Taxi Association Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={associationName}
                      onChange={(e) => setAssociationName(e.target.value)}
                      placeholder="e.g. Soweto United Taxi Association"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">
                      Registration Number (Optional)
                    </span>
                    <input
                      type="text"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      placeholder="e.g. GP-TA-2026-0194"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] font-mono text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">Operating Region</span>
                    <input
                      type="text"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      placeholder="e.g. Gauteng · Johannesburg"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">
                      Select Your Taxi Association *
                    </span>
                    <select
                      required
                      value={associationId}
                      onChange={(e) => setAssociationId(e.target.value)}
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
                    >
                      {directory.length === 0 ? (
                        <option value="">Loading associations...</option>
                      ) : (
                        directory.map((a) => (
                          <option key={a.id} value={a.id} className="bg-[#061F1C]">
                            {a.name} ({a.code}) — {a.region}
                          </option>
                        ))
                      )}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">
                      Operator ID (Optional)
                    </span>
                    <input
                      type="text"
                      value={operatorCode}
                      onChange={(e) => setOperatorCode(e.target.value)}
                      placeholder="Auto-assigned if blank (e.g. OP-012)"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] font-mono text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">
                      Vehicle Registration (Optional)
                    </span>
                    <input
                      type="text"
                      value={vehicleReg}
                      onChange={(e) => setVehicleReg(e.target.value)}
                      placeholder="e.g. GP 0048 ZN"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                  </label>
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-[12px] font-medium text-[#C6DBD3]">
                      Primary Route (Optional)
                    </span>
                    <input
                      type="text"
                      value={route}
                      onChange={(e) => setRoute(e.target.value)}
                      placeholder="e.g. Bree Street ↔ Soweto"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                  </label>
                </div>
              )}

              {/* Shared Personal & Credentials Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[#C6DBD3]">Full Name *</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={accountType === 'admin' ? 'e.g. Thabo Mokoena' : 'e.g. Sipho Dlamini'}
                    className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[#C6DBD3]">Contact Number *</span>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="e.g. +27 82 411 9021"
                    className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-[12px] font-medium text-[#C6DBD3]">Email Address *</span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.co.za"
                    className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[#C6DBD3]">Password *</span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] pl-3.5 pr-10 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#899C95] hover:text-[#F4F8F5] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-[#C6DBD3]">Confirm Password *</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-3.5 py-2.5 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                  />
                </label>
              </div>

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
                    ? 'Creating account...'
                    : accountType === 'admin'
                      ? 'Create Association Account'
                      : 'Create Taxi Operator Account'}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[2.3]" />
              </button>
            </form>

            <div className="pt-3 border-t border-[#183A32] flex items-center justify-between text-[13px] text-[#899C95]">
              <span>Already have an account?</span>
              <button
                type="button"
                onClick={() => navigate('/signin')}
                className="text-[#B5FF43] hover:underline font-semibold cursor-pointer"
              >
                Sign in instead →
              </button>
            </div>
          </div>
        )}
      </div>

      <ToastContainer />
    </div>
  );
};
