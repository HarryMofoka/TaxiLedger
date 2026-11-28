import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  FileText,
  Play,
  ShieldCheck,
  Sprout,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { CardWaveOverlay } from '../components/Icons';
import { Navbar } from '../components/Navbar';
import { PhoneMockup } from '../components/PhoneMockup';
import { ToastContainer } from '../components/shared/ToastContainer';
import { useAuth } from '../context/AuthContext';
import { useLedger } from '../context/LedgerContext';
import { useWallet } from '../context/WalletContext';
import {
  HERO_AVATARS,
  INITIAL_CONTRIBUTIONS,
  TESTIMONIALS,
} from '../data/ledgerData';
import { useRouter } from '../lib/router';

export const LandingPage: React.FC = () => {
  const { navigate } = useRouter();
  const { authUser } = useAuth();
  const { operators, contributions, addToast } = useLedger();
  const { address, connect, error } = useWallet();

  const [activeSection, setActiveSection] = useState('home');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConnect = async () => {
    const ok = await connect();
    if (ok) {
      addToast({ variant: 'success', title: 'Wallet connected' });
    } else {
      addToast({
        variant: 'warning',
        title: 'Wallet not connected',
        description:
          error || 'Install Core Wallet or MetaMask to connect a real Avalanche Fuji wallet.',
      });
    }
  };

  const totalZar = contributions
    .filter((c) => c.status !== 'Failed')
    .reduce((sum, c) => sum + c.amountZar, 0);

  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  const features = [
    {
      title: 'Register Operators',
      description: 'Add taxi operators to your association directory securely.',
      icon: UserPlus,
      action: () => navigate('/operators'),
    },
    {
      title: 'Record Contributions',
      description: 'Log member contributions with full accountability.',
      icon: FileText,
      action: () => navigate('/dashboard'),
    },
    {
      title: 'Verify Payments',
      description: 'Independently check payment receipts against Avalanche Fuji.',
      icon: ShieldCheck,
      action: () => navigate('/verify'),
    },
    {
      title: 'Association Reports',
      description: 'Track contribution trends and export clean ZAR summaries.',
      icon: TrendingUp,
      action: () => navigate('/reports'),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden landing-bg">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="w-full h-full opacity-60">
          <path
            d="M-120,260 C240,120 480,420 880,240 C1160,110 1340,210 1560,150 L1560,480 C1240,560 920,340 540,490 C260,600 40,510 -120,440 Z"
            fill="url(#bgRibbon1)"
          />
          <path
            d="M-100,640 C260,520 560,780 960,620 C1220,520 1400,630 1540,580 L1540,920 L-100,920 Z"
            fill="url(#bgRibbon2)"
          />
          <defs>
            <linearGradient id="bgRibbon1" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#A7F3D0" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#6EE7B7" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="bgRibbon2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#99F6E4" stopOpacity="0.22" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <Navbar
        activeSection={activeSection}
        isAuthenticated={Boolean(authUser)}
        onNavigate={scrollToSection}
        onOpenDashboard={() => navigate('/dashboard')}
        onOpenSignIn={() => navigate('/signin')}
        onOpenSignUp={() => navigate('/signup')}
        onOpenVerifyPage={() => navigate('/verify')}
        walletAddress={address}
        onConnectWallet={() => void handleConnect()}
      />

      <main className="flex-1">
        <section id="home" className="relative pt-8 sm:pt-12 pb-10 sm:pb-14">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] sm:h-[600px] overflow-hidden">
            <div className="max-w-[1380px] mx-auto relative h-full">
              <img
                src="/images/hero-taxis.jpg"
                alt="Row of white South African minibus taxis with Johannesburg skyline"
                className="absolute right-0 top-0 h-full w-full lg:w-[76%] object-cover object-center opacity-90 hero-taxis-mask"
              />
            </div>
          </div>

          <div className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
              <div className="lg:col-span-7 max-w-[560px]">
                <button
                  type="button"
                  onClick={() => navigate('/verify')}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-emerald-500/20 shadow-[0_4px_14px_rgba(16,185,129,0.1)] text-[12.5px] font-semibold text-[#112A22] transition cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-[#19B26B] shadow-[0_0_8px_#19B26B]" />
                  <span>Avalanche Fuji C-Chain (43113)</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#149B5C]" />
                </button>

                <h1 className="mt-5 text-[54px] sm:text-[66px] lg:text-[72px] font-extrabold tracking-[-0.035em] leading-[1.02]">
                  <span className="text-[#091913]">Taxi</span>
                  <span className="text-[#149B5C]">Ledger</span>
                </h1>

                <p className="mt-3 text-[25px] sm:text-[31px] font-bold text-[#0F211B] leading-[1.18] tracking-[-0.02em]">
                  Making taxi association
                  <br className="hidden sm:block" /> contributions transparent.
                </p>

                <p className="mt-4 text-[15px] sm:text-[15.5px] text-[#354E46] leading-[1.58] max-w-[465px]">
                  A blockchain-powered solution for registering taxi operators, recording
                  contributions and verifying payment records.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#061F1C] hover:bg-[#0B2924] active:scale-[0.98] text-[#B5FF43] text-[14.5px] font-semibold shadow-[0_10px_24px_-6px_rgba(6,31,28,0.45)] transition cursor-pointer"
                  >
                    <span>Open Association Dashboard</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.3]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/verify')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/80 hover:bg-white border border-[#0B251C]/20 text-[#0B221A] text-[14.5px] font-semibold backdrop-blur-sm shadow-sm transition cursor-pointer"
                  >
                    <span>Verify a Payment</span>
                    <Play className="w-3.5 h-3.5 fill-[#0B221A]" />
                  </button>
                </div>

                <div className="mt-8 flex items-center gap-3.5">
                  <div className="flex -space-x-2.5">
                    {HERO_AVATARS.map((avatar, idx) => (
                      <img
                        key={avatar.alt}
                        src={avatar.src}
                        alt={avatar.alt}
                        className={`w-9 h-9 rounded-full ring-2 ring-white object-cover shadow-sm ${
                          idx === 2 ? 'scale-110' : ''
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[12.5px] leading-[1.35] text-[#28423A] font-medium max-w-[195px]">
                    Built for transparent South African taxi associations
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end pt-4 lg:pt-0">
                <PhoneMockup
                  contributions={INITIAL_CONTRIBUTIONS}
                  operatorCount={operators.length}
                  contributionCount={contributions.length}
                  onOpenRecordModal={() => navigate('/dashboard')}
                  onSelectReceipt={(record) =>
                    navigate(`/verify?q=${encodeURIComponent(record.id)}`)
                  }
                />
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="relative z-10 py-6 sm:py-8">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <button
                    key={feature.title}
                    type="button"
                    onClick={feature.action}
                    className="group relative overflow-hidden text-left rounded-[20px] p-6 dark-emerald-card hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  >
                    <CardWaveOverlay className="absolute bottom-0 left-0 w-full h-24 opacity-80" />
                    <div className="relative z-10">
                      <div className="w-11 h-11 rounded-[12px] bg-[#123B2C] border border-emerald-400/25 flex items-center justify-center text-[#B5FF43] shadow-[0_0_24px_rgba(94,231,156,0.2)] group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5 stroke-[2]" />
                      </div>
                      <h2 className="mt-5 text-[17px] font-semibold text-white tracking-[-0.01em]">
                        {feature.title}
                      </h2>
                      <p className="mt-2 text-[13.5px] leading-[1.52] text-emerald-100/75">
                        {feature.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section id="about" className="relative z-10 py-10 sm:py-14">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
              <div className="lg:col-span-4 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D8FAE8] border border-emerald-500/20 text-[#0D3828] text-[12.5px] font-semibold shadow-sm">
                  <Sprout className="w-3.5 h-3.5 text-[#149B5C]" />
                  <span>Why TaxiLedger?</span>
                </div>

                <h2 className="text-[32px] sm:text-[37px] font-extrabold text-[#0A1E17] leading-[1.12] tracking-[-0.025em]">
                  A more transparent
                  <br />
                  taxi industry
                </h2>

                <p className="text-[14.5px] text-[#355147] leading-[1.6] max-w-[360px]">
                  TaxiLedger uses Avalanche&apos;s secure and scalable blockchain to give every member
                  a verifiable record of contributions.
                </p>

                <ul className="pt-1 space-y-2.5">
                  {[
                    'Tamper resistant records',
                    'Independent verification',
                    'Shared source of truth',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-[14px] font-medium text-[#112A22]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#169C5D] text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/verify')}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/75 hover:bg-white border border-[#0B251C]/20 text-[13.5px] font-semibold text-[#0B221A] shadow-sm transition cursor-pointer"
                  >
                    <span>Explore Verification</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-[430px] aspect-square flex items-center justify-center">
                  <img
                    src="/images/avalanche-network.jpg"
                    alt="3D isometric Avalanche blockchain network cube illustration"
                    className="w-full h-full object-contain network-blend-mask select-none"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <div className="relative overflow-hidden rounded-[22px] p-6 sm:p-7 dark-emerald-card">
                  <CardWaveOverlay className="absolute bottom-0 left-0 w-full h-28 opacity-90" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between text-[15px] font-semibold text-white">
                      <span className="inline-flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#B5FF43]" />
                        Workspace Summary
                      </span>
                    </div>

                    <div className="mt-6 space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-[#123B2C] border border-emerald-400/20 flex items-center justify-center text-[#B5FF43] shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[26px] font-bold leading-none text-white tracking-tight">
                            {operators.length}
                          </div>
                          <div className="mt-1 text-[12px] text-emerald-100/70">
                            Operators in Directory
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-[#123B2C] border border-emerald-400/20 flex items-center justify-center text-[#B5FF43] shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[26px] font-bold leading-none text-white tracking-tight">
                            R{totalZar.toLocaleString('en-ZA')}
                          </div>
                          <div className="mt-1 text-[12px] text-emerald-100/70">
                            Recorded Ledger (Demo)
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-[#123B2C] border border-emerald-400/20 flex items-center justify-center text-[#B5FF43] shrink-0">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-[22px] font-bold leading-none text-white tracking-tight">
                            Fuji 43113
                          </div>
                          <div className="mt-1 text-[12px] text-emerald-100/70">
                            Live RPC Verification Ready
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative z-10 pb-14 pt-2">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 relative overflow-hidden rounded-[22px] p-7 dark-emerald-card flex flex-col justify-between min-h-[218px]">
                <CardWaveOverlay className="absolute bottom-0 left-0 w-full h-24 opacity-70" />
                <div className="relative z-10">
                  <div className="text-[38px] leading-none font-serif text-[#86EFAC] select-none -mb-2">
                    &ldquo;
                  </div>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.6] text-white/95 font-medium pl-5">
                    {activeTestimonial.quote}
                  </p>
                </div>

                <div className="relative z-10 mt-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeTestimonial.avatar}
                      alt={activeTestimonial.name}
                      className={`w-11 h-11 rounded-full object-cover ring-2 ring-emerald-400/35 ${
                        testimonialIdx === 2 ? 'scale-110' : ''
                      }`}
                    />
                    <div>
                      <div className="text-[14px] font-semibold text-white leading-tight">
                        {activeTestimonial.name}
                      </div>
                      <div className="text-[12px] text-emerald-100/65 mt-0.5">
                        {activeTestimonial.role}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Testimonials">
                    {TESTIMONIALS.map((item, idx) => (
                      <button
                        key={item.name}
                        type="button"
                        aria-label={`Show testimonial from ${item.name}`}
                        onClick={() => setTestimonialIdx(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === testimonialIdx
                            ? 'w-5 bg-[#9AF5B4]'
                            : 'w-2 bg-white/30 hover:bg-white/55'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 relative overflow-hidden rounded-[22px] dark-emerald-card min-h-[218px] flex items-center">
                <img
                  src="/images/hero-taxis.jpg"
                  alt="South African taxi fleet parked in formation"
                  className="pointer-events-none absolute right-0 top-0 h-full w-[66%] object-cover object-center opacity-85 cta-taxis-mask"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071A14] via-[#09241C]/88 to-transparent" />

                <div className="relative z-10 p-7 sm:p-8 max-w-[360px]">
                  <h2 className="text-[24px] sm:text-[26px] font-bold text-white tracking-[-0.02em]">
                    Stronger together
                  </h2>
                  <p className="mt-2 text-[13.5px] leading-[1.55] text-emerald-100/80">
                    Transparent contributions. A more accountable taxi community.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B5FF43] hover:bg-[#c5ff66] active:scale-[0.98] text-[#001B18] text-[13.5px] font-bold shadow-[0_8px_20px_rgba(181,255,67,0.28)] transition cursor-pointer"
                  >
                    <span>Launch TaxiLedger</span>
                    <ChevronRight className="w-4 h-4 stroke-[2.3]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer
        onNavigate={scrollToSection}
        onOpenVerifyModal={() => navigate('/verify')}
      />
      <ToastContainer />
    </div>
  );
};
