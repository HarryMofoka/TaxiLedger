export type UserRole = 'admin' | 'operator' | 'public';

export type WorkspaceMode = 'demo' | 'live';

export type ContributionType =
  | 'Monthly contribution'
  | 'Weekly contribution'
  | 'Special levy'
  | 'Other';

export type ContributionStatus =
  | 'Confirmed'
  | 'Pending'
  | 'Off-Chain Draft'
  | 'Failed';

export type OperatorStatus = 'Active' | 'Inactive';

export type RoutePath =
  | '/'
  | '/signin'
  | '/signup'
  | '/dashboard'
  | '/operators'
  | '/contributions'
  | '/verify'
  | '/reports'
  | '/association'
  | '/activity'
  | '/settings';

export interface Operator {
  id: string;
  associationId: string;
  operatorCode: string; // e.g., OP-001 (association-issued ID)
  fullName: string;
  contactNumber: string;
  vehicleReg?: string;
  route?: string;
  walletAddress?: string;
  registrationDate: string; // ISO date string
  status: OperatorStatus;
  notes?: string;
  isDemo?: boolean;
}

export interface Contribution {
  id: string;
  reference: string; // e.g., TL-2026-0086
  associationId: string;
  associationName: string;
  operatorId: string;
  operatorCode: string;
  operatorName: string;
  vehicleReg?: string;
  amountZar: number;
  contributionType: ContributionType;
  paymentReference?: string;
  description?: string;
  date: string; // ISO timestamp
  recordedBy: string;
  recordedByWallet?: string;
  status: ContributionStatus;
  txHash?: string;
  blockNumber?: number;
  chainId?: number;
  contractAddress?: string;
  onChainVerified: boolean;
  isDemo?: boolean;
}

export type ActivityCategory = 'application' | 'blockchain';

export type ActivityEventType =
  | 'operator_registered'
  | 'operator_updated'
  | 'contribution_initiated'
  | 'contribution_confirmed'
  | 'contribution_failed'
  | 'record_verified'
  | 'association_updated'
  | 'admin_action';

export interface ActivityEvent {
  id: string;
  category: ActivityCategory;
  type: ActivityEventType;
  title: string;
  description: string;
  actor: string;
  timestamp: string; // ISO timestamp
  reference?: string;
  txHash?: string;
  isDemo?: boolean;
}

export interface AssociationProfile {
  id: string;
  name: string;
  shortName: string;
  registrationNumber: string;
  region: string;
  adminContactName: string;
  adminContactEmail: string;
  adminContactPhone: string;
  walletAddress: string;
  status: 'Active' | 'Pending Review' | 'Suspended';
  monthlyTargetZar: number | null;
}

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
  title: string;
  operatorId?: string; // Set when role === 'operator'
}

export interface NotificationSettings {
  txConfirmations: boolean;
  txFailures: boolean;
  newOperators: boolean;
  importantActivity: boolean;
}

export interface ToastItem {
  id: string;
  variant: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}

export type VerificationOutcome =
  | 'verified'
  | 'pending'
  | 'offchain_only'
  | 'not_found'
  | 'invalid'
  | 'failed';

export interface OnChainReceiptSummary {
  txHash: string;
  blockNumber?: number;
  from?: string;
  to?: string;
  status: 'confirmed' | 'failed' | 'pending';
  logsCount: number;
  contractMatchesConfigured: boolean | null;
  timestampIso?: string;
}

export interface VerificationResult {
  query: string;
  outcome: VerificationOutcome;
  summary: string;
  detail: string;
  checkedAt: string;
  localRecord?: Contribution;
  onChain?: OnChainReceiptSummary;
  explorerUrl?: string;
}
