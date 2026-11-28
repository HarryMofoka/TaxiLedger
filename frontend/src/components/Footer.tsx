import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { AvalancheLogo, SouthAfricaFlag, TaxiMark } from './Icons';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenVerifyModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenVerifyModal }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-gradient-to-b from-[#061812] via-[#051510] to-[#030F0B] text-white pt-14 pb-8 border-t border-emerald-400/15"
    >
      {/* Subtle Bottom Horizon Green Wave */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-28 opacity-55"
        aria-hidden="true"
      >
        <path
          d="M0,120 C260,55 460,145 760,95 C1060,45 1240,125 1440,70 L1440,160 L0,160 Z"
          fill="url(#footerWave)"
        />
        <defs>
          <linearGradient id="footerWave" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#34D399" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.24" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-11 border-b border-emerald-400/15">
          {/* Column 1: Brand */}
          <div className="lg:col-span-4 space-y-4 max-w-xs">
            <div className="flex items-center gap-2.5">
              <TaxiMark className="w-8 h-8" />
              <span className="text-[20px] font-bold tracking-tight">
                <span className="text-white">Taxi</span>
                <span className="text-[#5EE79C]">Ledger</span>
              </span>
            </div>
            <p className="text-[13px] leading-[1.65] text-emerald-100/65">
              Building a more transparent and accountable taxi industry in South Africa with blockchain technology.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'X (Twitter)', glyph: '𝕏' },
                { label: 'GitHub', glyph: '⌘' },
                { label: 'LinkedIn', glyph: 'in' },
                { label: 'YouTube', glyph: '▶' },
              ].map((social) => (
                <a
                  key={social.label}
                  href="#contact"
                  onClick={(e) => e.preventDefault()}
                  aria-label={social.label}
                  className="w-8 h-8 rounded-full border border-emerald-400/20 bg-white/[0.03] hover:bg-[#9AF5B4] hover:text-[#062018] hover:border-[#9AF5B4] flex items-center justify-center text-[11px] font-bold text-emerald-100/80 transition"
                >
                  {social.glyph}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[13.5px] font-semibold text-white">Product</h4>
            <ul className="space-y-2.5 text-[13px] text-emerald-100/65">
              <li>
                <button type="button" onClick={() => onNavigate('features')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Features
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenVerifyModal} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Verify Receipt
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[13.5px] font-semibold text-white">Company</h4>
            <ul className="space-y-2.5 text-[13px] text-emerald-100/65">
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Our Mission
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Careers
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-[13.5px] font-semibold text-white">Resources</h4>
            <ul className="space-y-2.5 text-[13px] text-emerald-100/65">
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Documentation
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenVerifyModal} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Smart Contract
                </button>
              </li>
              <li>
                <a
                  href="https://testnet.snowtrace.io"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#9AF5B4] transition"
                >
                  Avalanche Explorer
                </a>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#9AF5B4] transition cursor-pointer">
                  Support
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5: Stay Updated */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
              <Mail className="w-4 h-4 text-[#86EFAC]" />
              <span>Stay Updated</span>
            </div>
            <p className="text-[12.5px] text-emerald-100/65 leading-relaxed">
              Get the latest updates on TaxiLedger.
            </p>
            <form onSubmit={handleSubscribe} className="relative flex items-center">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setSubscribed(false);
                  setEmail(e.target.value);
                }}
                placeholder="Enter your email"
                className="w-full rounded-full bg-[#0C271E] border border-emerald-400/20 pl-4 pr-11 py-2.5 text-[12.5px] text-white placeholder:text-emerald-100/40 focus:outline-none focus:border-[#86EFAC]"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="absolute right-1 w-8 h-8 rounded-full bg-[#9AF5B4] hover:bg-[#AEF9C3] text-[#062018] flex items-center justify-center transition cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            {subscribed && (
              <p className="inline-flex items-center gap-1 text-[11.5px] text-[#86EFAC]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Subscribed for updates!
              </p>
            )}
          </div>
        </div>

        {/* Bottom Legal & Origin Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-emerald-100/60">
          <div>© 2026 TaxiLedger. All rights reserved.</div>

          <div className="flex items-center gap-1.5 font-medium text-emerald-100/80">
            <span>Powered by Avalanche</span>
            <AvalancheLogo className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-2">
            <span>Built for a more transparent South Africa.</span>
            <SouthAfricaFlag className="w-5 h-3.5 rounded-[2px] shadow-sm" />
          </div>
        </div>
      </div>
    </footer>
  );
};
