import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileClock,
  Link2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { ContributionStatus, OperatorStatus } from '../../types/ledger';

type BadgeVariant =
  | ContributionStatus
  | OperatorStatus
  | 'Verified'
  | 'On-Chain'
  | 'Off-Chain'
  | 'Demo';

interface StatusBadgeProps {
  status: BadgeVariant;
  compact?: boolean;
}

const STYLES: Record<
  BadgeVariant,
  { bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Confirmed: {
    bg: 'bg-[#63E99B]/12',
    text: 'text-[#63E99B]',
    border: 'border-[#63E99B]/30',
    icon: CheckCircle2,
  },
  Verified: {
    bg: 'bg-[#63E99B]/12',
    text: 'text-[#63E99B]',
    border: 'border-[#63E99B]/30',
    icon: CheckCircle2,
  },
  Pending: {
    bg: 'bg-[#F5CA67]/12',
    text: 'text-[#F5CA67]',
    border: 'border-[#F5CA67]/30',
    icon: Clock,
  },
  'Off-Chain Draft': {
    bg: 'bg-[#70ECA3]/10',
    text: 'text-[#9EC4B6]',
    border: 'border-[#1E473D]',
    icon: FileClock,
  },
  Failed: {
    bg: 'bg-[#F27676]/12',
    text: 'text-[#F27676]',
    border: 'border-[#F27676]/30',
    icon: XCircle,
  },
  Active: {
    bg: 'bg-[#63E99B]/12',
    text: 'text-[#63E99B]',
    border: 'border-[#63E99B]/25',
    icon: CheckCircle2,
  },
  Inactive: {
    bg: 'bg-[#899C95]/12',
    text: 'text-[#899C95]',
    border: 'border-[#183A32]',
    icon: AlertCircle,
  },
  'On-Chain': {
    bg: 'bg-[#B5FF43]/12',
    text: 'text-[#B5FF43]',
    border: 'border-[#B5FF43]/30',
    icon: Link2,
  },
  'Off-Chain': {
    bg: 'bg-[#0B2924]',
    text: 'text-[#899C95]',
    border: 'border-[#183A32]',
    icon: FileClock,
  },
  Demo: {
    bg: 'bg-[#F5CA67]/10',
    text: 'text-[#F5CA67]',
    border: 'border-[#F5CA67]/25',
    icon: ShieldAlert,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, compact = false }) => {
  const cfg = STYLES[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap ${cfg.bg} ${cfg.text} ${cfg.border} ${
        compact ? 'px-2 py-0.5 text-[10.5px]' : 'px-2.5 py-0.5 text-[11.5px]'
      }`}
    >
      <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{status}</span>
    </span>
  );
};
