import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Link2,
  Lock,
  Save,
  Shield,
} from 'lucide-react';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLedger } from '../context/LedgerContext';
import { useWallet } from '../context/WalletContext';
import {
  AVALANCHE_FUJI,
  getExplorerAddressUrl,
  IS_CONTRACT_DEPLOYED,
  TAXILEDGER_CONTRACT_ADDRESS,
} from '../lib/avalanche';

export const AssociationPage: React.FC = () => {
  const { association, updateAssociation, user } = useLedger();
  const { address } = useWallet();

  const [name, setName] = useState(association.name);
  const [shortName, setShortName] = useState(association.shortName);
  const [registrationNumber, setRegistrationNumber] = useState(association.registrationNumber);
  const [region, setRegion] = useState(association.region);
  const [adminContactName, setAdminContactName] = useState(association.adminContactName);
  const [adminContactEmail, setAdminContactEmail] = useState(association.adminContactEmail);
  const [adminContactPhone, setAdminContactPhone] = useState(association.adminContactPhone);
  const [walletAddress, setWalletAddress] = useState(association.walletAddress);
  const [savedNotice, setSavedNotice] = useState(false);

  const isAdmin = user.role === 'admin';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const res = updateAssociation({
      name: name.trim() || association.name,
      shortName: shortName.trim() || association.shortName,
      registrationNumber: registrationNumber.trim(),
      region: region.trim(),
      adminContactName: adminContactName.trim(),
      adminContactEmail: adminContactEmail.trim(),
      adminContactPhone: adminContactPhone.trim(),
      walletAddress: walletAddress.trim(),
    });
    if (res.ok) {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-[20px] font-bold text-[#F4F8F5]">Association Management</h2>
          <p className="text-[12.5px] text-[#899C95]">
            Manage your association&apos;s application profile separately from on-chain Avalanche Fuji configuration.
          </p>
        </div>
        <StatusBadge status={association.status === 'Active' ? 'Active' : 'Inactive'} />
      </div>

      {!isAdmin && (
        <div className="rounded-xl p-3.5 bg-[#F5CA67]/10 border border-[#F5CA67]/30 flex items-center gap-2.5 text-[12.5px] text-[#F5CA67]">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Read-only view: Only authorised Association Administrators can edit association profile settings.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: Off-Chain Association Application Profile */}
        <form onSubmit={handleSave} className="lg:col-span-7 tl-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#183A32] pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#B5FF43]" />
              <h3 className="text-[15px] font-semibold text-[#F4F8F5]">
                Association Application Profile
              </h3>
            </div>
            <StatusBadge status="Off-Chain" compact />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[11.5px] text-[#899C95]">Association Name</span>
              <input
                type="text"
                disabled={!isAdmin}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Short Name</span>
              <input
                type="text"
                disabled={!isAdmin}
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Association Identifier</span>
              <input
                type="text"
                disabled
                value={association.id}
                className="w-full rounded-xl bg-[#041815] border border-[#183A32] px-3 py-2 text-[13px] font-mono text-[#70ECA3]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Registration Number</span>
              <input
                type="text"
                disabled={!isAdmin}
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] font-mono text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Region / Corridors</span>
              <input
                type="text"
                disabled={!isAdmin}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Administrative Contact</span>
              <input
                type="text"
                disabled={!isAdmin}
                value={adminContactName}
                onChange={(e) => setAdminContactName(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Contact Phone</span>
              <input
                type="text"
                disabled={!isAdmin}
                value={adminContactPhone}
                onChange={(e) => setAdminContactPhone(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[11.5px] text-[#899C95]">Administrative Email</span>
              <input
                type="email"
                disabled={!isAdmin}
                value={adminContactEmail}
                onChange={(e) => setAdminContactEmail(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1 sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-[11.5px] text-[#899C95]">
                  Association Treasury Wallet Address (Optional)
                </span>
                {isAdmin && address && (
                  <button
                    type="button"
                    onClick={() => setWalletAddress(address)}
                    className="text-[11px] text-[#B5FF43] hover:underline cursor-pointer"
                  >
                    Use connected wallet
                  </button>
                )}
              </div>
              <input
                type="text"
                disabled={!isAdmin}
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="0x... (configure with your Avalanche Fuji admin wallet)"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[12.5px] font-mono text-[#F4F8F5] placeholder:text-[#5B756D] disabled:opacity-65 focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between pt-2">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#63E99B]">
                  <CheckCircle2 className="w-4 h-4" /> Changes saved
                </span>
              ) : (
                <span className="text-[11px] text-[#899C95]">
                  Stored in local application profile until backend persistence is connected.
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[12.5px] font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save Profile
              </button>
            </div>
          )}
        </form>

        {/* Right 5 cols: Blockchain Configuration */}
        <div className="lg:col-span-5 space-y-4">
          <div className="tl-card p-5 space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#183A32] pb-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#B5FF43]" />
                <h3 className="text-[15px] font-semibold text-[#F4F8F5]">
                  Blockchain Configuration
                </h3>
              </div>
              <StatusBadge status="On-Chain" compact />
            </div>

            <div className="space-y-3 text-[12.5px]">
              <div className="rounded-xl p-3 bg-[#001815] border border-[#183A32]">
                <div className="text-[11px] text-[#899C95]">Network</div>
                <div className="mt-0.5 font-semibold text-[#F4F8F5]">{AVALANCHE_FUJI.name}</div>
                <div className="text-[11px] font-mono text-[#70ECA3]">
                  Chain ID: {AVALANCHE_FUJI.chainId} ({AVALANCHE_FUJI.chainIdHex})
                </div>
              </div>

              <div className="rounded-xl p-3 bg-[#001815] border border-[#183A32]">
                <div className="text-[11px] text-[#899C95]">RPC Endpoint</div>
                <div className="mt-0.5 font-mono text-[11.5px] text-[#C6DBD3] break-all">
                  {AVALANCHE_FUJI.rpcUrl}
                </div>
              </div>

              <div className="rounded-xl p-3 bg-[#001815] border border-[#183A32]">
                <div className="text-[11px] text-[#899C95]">Smart Contract Address</div>
                {IS_CONTRACT_DEPLOYED && TAXILEDGER_CONTRACT_ADDRESS ? (
                  <div className="mt-1 space-y-1">
                    <div className="font-mono text-[11.5px] text-[#B5FF43] break-all">
                      {TAXILEDGER_CONTRACT_ADDRESS}
                    </div>
                    <a
                      href={getExplorerAddressUrl(TAXILEDGER_CONTRACT_ADDRESS)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11.5px] text-[#70ECA3] hover:underline"
                    >
                      Inspect on Fuji Explorer <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ) : (
                  <div className="mt-1.5 flex items-start gap-2 text-[11.5px] text-[#F5CA67]">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Not yet deployed. Set <code className="font-mono">VITE_TAXILEDGER_CONTRACT_ADDRESS</code> after deploying <code className="font-mono">TaxiLedger.sol</code> to Fuji.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="tl-card p-4 space-y-2 text-[12px]">
            <div className="flex items-center gap-2 font-semibold text-[#F4F8F5]">
              <Shield className="w-4 h-4 text-[#70ECA3]" /> Multi-Association Data Isolation
            </div>
            <p className="text-[#899C95] leading-relaxed">
              Every operator and contribution record is scoped to <code className="font-mono text-[#C6DBD3]">{association.id}</code>. Once a backend database with tenant-level RLS is connected, each association will remain strictly isolated.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
