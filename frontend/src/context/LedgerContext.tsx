import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_ASSOCIATION,
  DEMO_ACTIVITIES,
  DEMO_CONTRIBUTIONS,
  DEMO_OPERATORS,
} from '../data/ledgerData';
import { supabase } from '../lib/supabase';
import {
  ActivityEvent,
  AssociationProfile,
  Contribution,
  ContributionType,
  NotificationSettings,
  Operator,
  OperatorStatus,
  ToastItem,
  UserProfile,
  UserRole,
  WorkspaceMode,
} from '../types/ledger';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'taxiledger_app_state_v2';

interface PersistedWorkspaceData {
  operators: Operator[];
  contributions: Contribution[];
  activities: ActivityEvent[];
  association: AssociationProfile;
}

interface PersistedState {
  workspaceMode: WorkspaceMode;
  demoData: PersistedWorkspaceData;
  liveData: PersistedWorkspaceData;
  user: UserProfile;
  notifications: NotificationSettings;
  unreadNotifications: number;
}

const INITIAL_LIVE_ASSOCIATION: AssociationProfile = {
  id: 'ASSOC-LIVE-001',
  name: 'My Taxi Association',
  shortName: 'Association',
  registrationNumber: '',
  region: 'South Africa',
  adminContactName: 'Association Administrator',
  adminContactEmail: '',
  adminContactPhone: '',
  walletAddress: '',
  status: 'Active',
  monthlyTargetZar: null,
};

function createDefaultState(): PersistedState {
  return {
    workspaceMode: 'live',
    demoData: {
      operators: DEMO_OPERATORS,
      contributions: DEMO_CONTRIBUTIONS,
      activities: DEMO_ACTIVITIES,
      association: DEFAULT_ASSOCIATION,
    },
    liveData: {
      operators: [],
      contributions: [],
      activities: [],
      association: INITIAL_LIVE_ASSOCIATION,
    },
    user: {
      name: 'Guest Visitor',
      email: '',
      role: 'public',
      title: 'Public Verifier',
    },
    notifications: {
      txConfirmations: true,
      txFailures: true,
      newOperators: true,
      importantActivity: true,
    },
    unreadNotifications: 0,
  };
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = createDefaultState();
    return {
      workspaceMode: parsed.workspaceMode === 'demo' ? 'demo' : 'live',
      demoData: parsed.demoData ?? defaults.demoData,
      liveData: parsed.liveData ?? defaults.liveData,
      user: parsed.user ?? defaults.user,
      notifications: parsed.notifications ?? defaults.notifications,
      unreadNotifications:
        typeof parsed.unreadNotifications === 'number'
          ? parsed.unreadNotifications
          : defaults.unreadNotifications,
    };
  } catch {
    return createDefaultState();
  }
}

export interface NewOperatorInput {
  fullName: string;
  contactNumber: string;
  operatorCode: string;
  vehicleReg?: string;
  route?: string;
  notes?: string;
}

export interface NewContributionInput {
  operatorId: string;
  amountZar: number;
  contributionType: ContributionType;
  paymentReference?: string;
  description?: string;
  status: Contribution['status'];
  txHash?: string;
  blockNumber?: number;
  chainId?: number;
  contractAddress?: string;
  onChainVerified: boolean;
  recordedByWallet?: string;
}

interface LedgerContextValue {
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  isSyncingDb: boolean;
  operators: Operator[];
  contributions: Contribution[];
  activities: ActivityEvent[];
  association: AssociationProfile;
  user: UserProfile;
  notifications: NotificationSettings;
  unreadNotifications: number;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  markNotificationsRead: () => void;
  setUserRole: (role: UserRole) => void;
  updateUserProfile: (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'title'>>) => void;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  updateAssociation: (patch: Partial<AssociationProfile>) => { ok: boolean; error?: string };
  registerOperator: (input: NewOperatorInput) => { ok: boolean; operator?: Operator; error?: string };
  toggleOperatorStatus: (operatorId: string) => { ok: boolean; error?: string };
  addContribution: (input: NewContributionInput) => { ok: boolean; contribution?: Contribution; error?: string };
  logVerificationActivity: (query: string, outcomeLabel: string, txHash?: string) => void;
  resetDemoWorkspace: () => void;
  refreshLiveData: () => Promise<void>;
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authUser, profile, operatorRecordId, refreshProfile } = useAuth();
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isSyncingDb, setIsSyncingDb] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync live Supabase workspace when authenticated
  const refreshLiveData = useCallback(async () => {
    if (!supabase || !authUser || !profile?.association_id) return;
    setIsSyncingDb(true);
    try {
      const [assocRes, opsRes, contribRes, actRes] = await Promise.all([
        supabase
          .from('associations')
          .select('*')
          .eq('id', profile.association_id)
          .maybeSingle(),
        supabase
          .from('operators')
          .select('*')
          .order('registration_date', { ascending: false }),
        supabase
          .from('contributions')
          .select('*')
          .order('recorded_at', { ascending: false }),
        supabase
          .from('activity_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50),
      ]);

      const assocRow = assocRes.data as Record<string, unknown> | null;
      const mappedAssoc: AssociationProfile = assocRow
        ? {
            id: String(assocRow.id),
            name: String(assocRow.name ?? 'Taxi Association'),
            shortName: String(assocRow.short_name ?? assocRow.name ?? 'Association'),
            registrationNumber: String(assocRow.registration_number ?? ''),
            region: String(assocRow.region ?? 'South Africa'),
            adminContactName: String(assocRow.admin_contact_name ?? ''),
            adminContactEmail: String(assocRow.admin_contact_email ?? ''),
            adminContactPhone: String(assocRow.admin_contact_phone ?? ''),
            walletAddress: String(assocRow.wallet_address ?? ''),
            status: (assocRow.status as AssociationProfile['status']) ?? 'Active',
            monthlyTargetZar:
              assocRow.monthly_target_zar !== null && assocRow.monthly_target_zar !== undefined
                ? Number(assocRow.monthly_target_zar)
                : null,
          }
        : INITIAL_LIVE_ASSOCIATION;

      const mappedOps: Operator[] = (opsRes.data ?? []).map((row: Record<string, unknown>) => ({
        id: String(row.id),
        associationId: String(row.association_id),
        operatorCode: String(row.operator_code),
        fullName: String(row.full_name),
        contactNumber: String(row.contact_number),
        vehicleReg: row.vehicle_reg ? String(row.vehicle_reg) : undefined,
        route: row.route ? String(row.route) : undefined,
        walletAddress: row.wallet_address ? String(row.wallet_address) : undefined,
        registrationDate: String(row.registration_date ?? row.created_at),
        status: (row.status as OperatorStatus) ?? 'Active',
        notes: row.notes ? String(row.notes) : undefined,
        isDemo: false,
      }));

      const mappedContribs: Contribution[] = (contribRes.data ?? []).map(
        (row: Record<string, unknown>) => ({
          id: String(row.id),
          reference: String(row.reference),
          associationId: String(row.association_id),
          associationName: mappedAssoc.name,
          operatorId: String(row.operator_id),
          operatorCode: String(row.operator_code),
          operatorName: String(row.operator_name),
          vehicleReg: row.vehicle_reg ? String(row.vehicle_reg) : undefined,
          amountZar: Number(row.amount_zar),
          contributionType: row.contribution_type as ContributionType,
          paymentReference: row.payment_reference ? String(row.payment_reference) : undefined,
          description: row.description ? String(row.description) : undefined,
          date: String(row.recorded_at),
          recordedBy: String(row.recorded_by_name),
          recordedByWallet: row.recorded_by_wallet ? String(row.recorded_by_wallet) : undefined,
          status: row.status as Contribution['status'],
          txHash: row.tx_hash ? String(row.tx_hash) : undefined,
          blockNumber: row.block_number ? Number(row.block_number) : undefined,
          chainId: row.chain_id ? Number(row.chain_id) : undefined,
          contractAddress: row.contract_address ? String(row.contract_address) : undefined,
          onChainVerified: Boolean(row.on_chain_verified),
          isDemo: false,
        })
      );

      const mappedActs: ActivityEvent[] = (actRes.data ?? []).map((row: Record<string, unknown>) => ({
        id: String(row.id),
        category: row.category as ActivityEvent['category'],
        type: row.type as ActivityEvent['type'],
        title: String(row.title),
        description: String(row.description),
        actor: String(row.actor_name),
        timestamp: String(row.created_at),
        reference: row.reference ? String(row.reference) : undefined,
        txHash: row.tx_hash ? String(row.tx_hash) : undefined,
        isDemo: false,
      }));

      setState((prev) => ({
        ...prev,
        liveData: {
          association: mappedAssoc,
          operators: mappedOps,
          contributions: mappedContribs,
          activities: mappedActs,
        },
      }));
    } finally {
      setIsSyncingDb(false);
    }
  }, [authUser, profile?.association_id]);

  // Reflect authoritative Supabase Auth profile into Ledger user state
  useEffect(() => {
    if (authUser && profile) {
      setState((prev) => ({
        ...prev,
        user: {
          name: profile.full_name,
          email: profile.email,
          role: profile.role,
          title: profile.title,
          operatorId:
            profile.role === 'operator'
              ? operatorRecordId ?? (prev.workspaceMode === 'demo' ? prev.demoData.operators[0]?.id : undefined)
              : undefined,
        },
      }));
      void refreshLiveData();
    } else if (!authUser) {
      setState((prev) => ({
        ...prev,
        user: {
          name: 'Public Visitor',
          email: '',
          role: 'public',
          title: 'Public Verifier',
        },
      }));
    }
  }, [authUser, operatorRecordId, profile, refreshLiveData]);

  const activeKey: 'demoData' | 'liveData' =
    state.workspaceMode === 'demo' ? 'demoData' : 'liveData';
  const activeWorkspace = state[activeKey];

  const effectiveUser: UserProfile = useMemo(() => {
    if (state.user.role === 'operator' && state.workspaceMode === 'demo' && !state.user.operatorId) {
      return { ...state.user, operatorId: state.demoData.operators[0]?.id };
    }
    return state.user;
  }, [state.demoData.operators, state.user, state.workspaceMode]);

  const isLiveSupabaseMode = Boolean(supabase && authUser && profile && state.workspaceMode === 'live');

  const setWorkspaceMode = useCallback(
    (mode: WorkspaceMode) => {
      setState((prev) => ({ ...prev, workspaceMode: mode }));
      addToast({
        variant: 'info',
        title: mode === 'demo' ? 'Switched to Demo Dataset' : 'Switched to Live Database',
        description:
          mode === 'demo'
            ? 'Viewing sample demonstration data only. Live Supabase records are untouched.'
            : 'Viewing live Supabase records scoped to your authenticated account.',
      });
    },
    [addToast]
  );

  const setUserRole = useCallback(
    (role: UserRole) => {
      if (authUser && profile) {
        addToast({
          variant: 'warning',
          title: 'Role is managed by your signed-in account',
          description: `You are signed in as ${profile.title}. Sign out and sign in with another account type to switch roles.`,
        });
        return;
      }
      const roleLabels: Record<UserRole, { name: string; title: string }> = {
        admin: { name: 'Thabo Mokoena', title: 'Association Administrator' },
        operator: { name: 'Sipho Dlamini', title: 'Registered Taxi Operator' },
        public: { name: 'Public Visitor', title: 'Independent Verifier' },
      };
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          role,
          name: roleLabels[role].name,
          title: roleLabels[role].title,
          operatorId: role === 'operator' ? prev.demoData.operators[0]?.id : undefined,
        },
      }));
    },
    [addToast, authUser, profile]
  );

  const updateUserProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'title'>>) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, ...patch },
      }));
      if (supabase && authUser) {
        void supabase
          .from('profiles')
          .update({
            ...(patch.name ? { full_name: patch.name } : {}),
            ...(patch.title ? { title: patch.title } : {}),
            updated_at: new Date().toISOString(),
          })
          .eq('id', authUser.id)
          .then(() => refreshProfile());
      }
      addToast({ variant: 'success', title: 'Account profile updated' });
    },
    [addToast, authUser, refreshProfile]
  );

  const updateNotificationSettings = useCallback((patch: Partial<NotificationSettings>) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...patch },
    }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((prev) => ({ ...prev, unreadNotifications: 0 }));
  }, []);

  const updateAssociation = useCallback(
    (patch: Partial<AssociationProfile>): { ok: boolean; error?: string } => {
      if (effectiveUser.role !== 'admin') {
        return {
          ok: false,
          error: 'Only authorised Association Administrators can update association settings.',
        };
      }
      setState((prev) => {
        const key: 'demoData' | 'liveData' = prev.workspaceMode === 'demo' ? 'demoData' : 'liveData';
        const current = prev[key];
        const updatedAssociation = { ...current.association, ...patch };
        const event: ActivityEvent = {
          id: `act-${Date.now()}`,
          category: 'application',
          type: 'association_updated',
          title: 'Association settings updated',
          description: `Updated association configuration for ${updatedAssociation.name}.`,
          actor: prev.user.name,
          timestamp: new Date().toISOString(),
          reference: updatedAssociation.id,
          isDemo: prev.workspaceMode === 'demo',
        };
        return {
          ...prev,
          [key]: {
            ...current,
            association: updatedAssociation,
            activities: [event, ...current.activities],
          },
          unreadNotifications: prev.unreadNotifications + 1,
        };
      });

      if (isLiveSupabaseMode && supabase && profile?.association_id) {
        const client = supabase;
        const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if (patch.name !== undefined) dbPatch.name = patch.name;
        if (patch.shortName !== undefined) dbPatch.short_name = patch.shortName;
        if (patch.registrationNumber !== undefined) dbPatch.registration_number = patch.registrationNumber;
        if (patch.region !== undefined) dbPatch.region = patch.region;
        if (patch.adminContactName !== undefined) dbPatch.admin_contact_name = patch.adminContactName;
        if (patch.adminContactEmail !== undefined) dbPatch.admin_contact_email = patch.adminContactEmail;
        if (patch.adminContactPhone !== undefined) dbPatch.admin_contact_phone = patch.adminContactPhone;
        if (patch.walletAddress !== undefined) dbPatch.wallet_address = patch.walletAddress;
        if (patch.monthlyTargetZar !== undefined) dbPatch.monthly_target_zar = patch.monthlyTargetZar;

        void client
          .from('associations')
          .update(dbPatch)
          .eq('id', profile.association_id)
          .then(async ({ error }) => {
            if (error) {
              addToast({ variant: 'error', title: 'Could not save to Supabase', description: error.message });
              return;
            }
            await client.from('activity_events').insert({
              association_id: profile.association_id,
              actor_id: authUser?.id,
              actor_name: effectiveUser.name,
              category: 'application',
              type: 'association_updated',
              title: 'Association settings updated',
              description: `Updated association configuration.`,
              reference: profile.association_id,
            });
            await refreshLiveData();
          });
      }

      addToast({ variant: 'success', title: 'Association settings saved' });
      return { ok: true };
    },
    [addToast, authUser?.id, effectiveUser.name, effectiveUser.role, isLiveSupabaseMode, profile?.association_id, refreshLiveData]
  );

  const registerOperator = useCallback(
    (input: NewOperatorInput): { ok: boolean; operator?: Operator; error?: string } => {
      if (effectiveUser.role !== 'admin') {
        return { ok: false, error: 'Only authorised Association Administrators can register operators.' };
      }
      const cleanCode = input.operatorCode.trim().toUpperCase();
      const cleanName = input.fullName.trim();
      const cleanPhone = input.contactNumber.trim();

      if (!cleanName || !cleanPhone || !cleanCode) {
        return { ok: false, error: 'Full name, contact number, and operator ID are required.' };
      }

      const duplicate = activeWorkspace.operators.some(
        (op) => op.operatorCode.toLowerCase() === cleanCode.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Operator ID "${cleanCode}" is already registered in this association.`,
        };
      }

      const newOperator: Operator = {
        id: `op-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        associationId: activeWorkspace.association.id,
        operatorCode: cleanCode,
        fullName: cleanName,
        contactNumber: cleanPhone,
        vehicleReg: input.vehicleReg?.trim().toUpperCase() || undefined,
        route: input.route?.trim() || undefined,
        registrationDate: new Date().toISOString(),
        status: 'Active',
        notes: input.notes?.trim() || undefined,
        isDemo: state.workspaceMode === 'demo',
      };

      const activity: ActivityEvent = {
        id: `act-${Date.now()}`,
        category: 'application',
        type: 'operator_registered',
        title: 'Operator registered (off-chain directory)',
        description: `${newOperator.fullName} (${newOperator.operatorCode}) registered in ${activeWorkspace.association.shortName}.`,
        actor: effectiveUser.name,
        timestamp: newOperator.registrationDate,
        reference: newOperator.operatorCode,
        isDemo: state.workspaceMode === 'demo',
      };

      setState((prev) => {
        const key: 'demoData' | 'liveData' = prev.workspaceMode === 'demo' ? 'demoData' : 'liveData';
        return {
          ...prev,
          [key]: {
            ...prev[key],
            operators: [newOperator, ...prev[key].operators],
            activities: [activity, ...prev[key].activities],
          },
          unreadNotifications: prev.unreadNotifications + 1,
        };
      });

      if (isLiveSupabaseMode && supabase && profile?.association_id) {
        const client = supabase;
        void client
          .from('operators')
          .insert({
            association_id: profile.association_id,
            operator_code: cleanCode,
            full_name: cleanName,
            contact_number: cleanPhone,
            vehicle_reg: newOperator.vehicleReg ?? null,
            route: newOperator.route ?? null,
            notes: newOperator.notes ?? null,
            status: 'Active',
          })
          .then(async ({ error }) => {
            if (error) {
              addToast({ variant: 'error', title: 'Failed to save operator to Supabase', description: error.message });
              await refreshLiveData();
              return;
            }
            await client.from('activity_events').insert({
              association_id: profile.association_id,
              actor_id: authUser?.id,
              actor_name: effectiveUser.name,
              category: 'application',
              type: 'operator_registered',
              title: 'Operator registered (off-chain directory)',
              description: `${cleanName} (${cleanCode}) registered in ${activeWorkspace.association.shortName}.`,
              reference: cleanCode,
            });
            await refreshLiveData();
          });
      }

      addToast({
        variant: 'success',
        title: `Operator ${newOperator.operatorCode} registered`,
        description: `${newOperator.fullName} saved to the association directory (off-chain).`,
      });

      return { ok: true, operator: newOperator };
    },
    [
      activeWorkspace.association.id,
      activeWorkspace.association.shortName,
      activeWorkspace.operators,
      addToast,
      authUser?.id,
      effectiveUser.name,
      effectiveUser.role,
      isLiveSupabaseMode,
      profile?.association_id,
      refreshLiveData,
      state.workspaceMode,
    ]
  );

  const toggleOperatorStatus = useCallback(
    (operatorId: string): { ok: boolean; error?: string } => {
      if (effectiveUser.role !== 'admin') {
        return { ok: false, error: 'Only authorised Association Administrators can update operator status.' };
      }
      const target = activeWorkspace.operators.find((o) => o.id === operatorId);
      if (!target) return { ok: false, error: 'Operator not found.' };
      const nextStatus: OperatorStatus = target.status === 'Active' ? 'Inactive' : 'Active';

      setState((prev) => {
        const key: 'demoData' | 'liveData' = prev.workspaceMode === 'demo' ? 'demoData' : 'liveData';
        const updatedOperators = prev[key].operators.map((o) =>
          o.id === operatorId ? { ...o, status: nextStatus } : o
        );
        const event: ActivityEvent = {
          id: `act-${Date.now()}`,
          category: 'application',
          type: 'operator_updated',
          title: `Operator status changed to ${nextStatus}`,
          description: `${target.fullName} (${target.operatorCode}) marked ${nextStatus}.`,
          actor: prev.user.name,
          timestamp: new Date().toISOString(),
          reference: target.operatorCode,
          isDemo: prev.workspaceMode === 'demo',
        };
        return {
          ...prev,
          [key]: {
            ...prev[key],
            operators: updatedOperators,
            activities: [event, ...prev[key].activities],
          },
        };
      });

      if (isLiveSupabaseMode && supabase && profile?.association_id) {
        const client = supabase;
        void client
          .from('operators')
          .update({ status: nextStatus })
          .eq('id', operatorId)
          .then(async () => {
            await client.from('activity_events').insert({
              association_id: profile.association_id,
              actor_id: authUser?.id,
              actor_name: effectiveUser.name,
              category: 'application',
              type: 'operator_updated',
              title: `Operator status changed to ${nextStatus}`,
              description: `${target.fullName} (${target.operatorCode}) marked ${nextStatus}.`,
              reference: target.operatorCode,
            });
            await refreshLiveData();
          });
      }

      return { ok: true };
    },
    [
      activeWorkspace.operators,
      authUser?.id,
      effectiveUser.name,
      effectiveUser.role,
      isLiveSupabaseMode,
      profile?.association_id,
      refreshLiveData,
    ]
  );

  const addContribution = useCallback(
    (input: NewContributionInput): { ok: boolean; contribution?: Contribution; error?: string } => {
      if (effectiveUser.role !== 'admin') {
        return { ok: false, error: 'Only authorised Association Administrators can record contributions.' };
      }
      const operator = activeWorkspace.operators.find((o) => o.id === input.operatorId);
      if (!operator) {
        return { ok: false, error: 'Selected taxi operator could not be found.' };
      }
      if (!Number.isFinite(input.amountZar) || input.amountZar <= 0) {
        return { ok: false, error: 'Contribution amount must be greater than R0.' };
      }

      const seq = activeWorkspace.contributions.length + 101;
      const prefix = state.workspaceMode === 'demo' ? 'TL-DEMO' : 'TL-2026';
      const generatedRef = `${prefix}-${String(seq).padStart(4, '0')}`;
      const reference = input.paymentReference?.trim() || generatedRef;
      const nowIso = new Date().toISOString();

      const record: Contribution = {
        id: `ct-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        reference,
        associationId: activeWorkspace.association.id,
        associationName: activeWorkspace.association.name,
        operatorId: operator.id,
        operatorCode: operator.operatorCode,
        operatorName: operator.fullName,
        vehicleReg: operator.vehicleReg,
        amountZar: input.amountZar,
        contributionType: input.contributionType,
        paymentReference: input.paymentReference?.trim() || undefined,
        description: input.description?.trim() || undefined,
        date: nowIso,
        recordedBy: effectiveUser.name,
        recordedByWallet: input.recordedByWallet,
        status: input.status,
        txHash: input.txHash,
        blockNumber: input.blockNumber,
        chainId: input.chainId,
        contractAddress: input.contractAddress,
        onChainVerified: input.onChainVerified,
        isDemo: state.workspaceMode === 'demo',
      };

      const isBlockchain = Boolean(input.txHash);
      const eventType: ActivityEvent['type'] =
        input.status === 'Confirmed'
          ? 'contribution_confirmed'
          : input.status === 'Failed'
            ? 'contribution_failed'
            : 'contribution_initiated';

      const activityTitle =
        input.status === 'Confirmed'
          ? 'Contribution confirmed on Avalanche Fuji'
          : input.status === 'Failed'
            ? 'Contribution transaction failed'
            : 'Contribution recorded (awaiting on-chain confirmation)';

      const activityDesc = `R${input.amountZar.toLocaleString('en-ZA')} (${input.contributionType}) for ${operator.fullName} (${operator.operatorCode}).`;

      const activity: ActivityEvent = {
        id: `act-${Date.now()}`,
        category: isBlockchain ? 'blockchain' : 'application',
        type: eventType,
        title: activityTitle,
        description: activityDesc,
        actor: effectiveUser.name,
        timestamp: nowIso,
        reference: record.reference,
        txHash: input.txHash,
        isDemo: state.workspaceMode === 'demo',
      };

      setState((prev) => {
        const key: 'demoData' | 'liveData' = prev.workspaceMode === 'demo' ? 'demoData' : 'liveData';
        return {
          ...prev,
          [key]: {
            ...prev[key],
            contributions: [record, ...prev[key].contributions],
            activities: [activity, ...prev[key].activities],
          },
          unreadNotifications: prev.unreadNotifications + 1,
        };
      });

      if (isLiveSupabaseMode && supabase && profile?.association_id) {
        const client = supabase;
        void client
          .from('contributions')
          .insert({
            reference: record.reference,
            association_id: profile.association_id,
            operator_id: operator.id,
            operator_code: operator.operatorCode,
            operator_name: operator.fullName,
            vehicle_reg: operator.vehicleReg ?? null,
            amount_zar: input.amountZar,
            contribution_type: input.contributionType,
            payment_reference: record.paymentReference ?? null,
            description: record.description ?? null,
            recorded_by: authUser?.id ?? null,
            recorded_by_name: effectiveUser.name,
            recorded_by_wallet: input.recordedByWallet ?? null,
            status: input.status,
            tx_hash: input.txHash ?? null,
            block_number: input.blockNumber ?? null,
            chain_id: input.chainId ?? null,
            contract_address: input.contractAddress ?? null,
            on_chain_verified: input.onChainVerified,
          })
          .then(async ({ error }) => {
            if (error) {
              addToast({ variant: 'error', title: 'Failed to save contribution to Supabase', description: error.message });
              await refreshLiveData();
              return;
            }
            await client.from('activity_events').insert({
              association_id: profile.association_id,
              actor_id: authUser?.id ?? null,
              actor_name: effectiveUser.name,
              category: isBlockchain ? 'blockchain' : 'application',
              type: eventType,
              title: activityTitle,
              description: activityDesc,
              reference: record.reference,
              tx_hash: input.txHash ?? null,
            });
            await refreshLiveData();
          });
      }

      return { ok: true, contribution: record };
    },
    [
      activeWorkspace.association.id,
      activeWorkspace.association.name,
      activeWorkspace.contributions.length,
      activeWorkspace.operators,
      addToast,
      authUser?.id,
      effectiveUser.name,
      effectiveUser.role,
      isLiveSupabaseMode,
      profile?.association_id,
      refreshLiveData,
      state.workspaceMode,
    ]
  );

  const logVerificationActivity = useCallback(
    (query: string, outcomeLabel: string, txHash?: string) => {
      setState((prev) => {
        const key: 'demoData' | 'liveData' = prev.workspaceMode === 'demo' ? 'demoData' : 'liveData';
        const event: ActivityEvent = {
          id: `act-${Date.now()}`,
          category: txHash ? 'blockchain' : 'application',
          type: 'record_verified',
          title: `Record verification checked (${outcomeLabel})`,
          description: `Verification lookup executed for "${query}".`,
          actor: prev.user.name,
          timestamp: new Date().toISOString(),
          reference: query.slice(0, 28),
          txHash,
          isDemo: prev.workspaceMode === 'demo',
        };
        return {
          ...prev,
          [key]: {
            ...prev[key],
            activities: [event, ...prev[key].activities],
          },
        };
      });

      if (isLiveSupabaseMode && supabase && profile?.association_id && authUser?.id) {
        void supabase.from('activity_events').insert({
          association_id: profile.association_id,
          actor_id: authUser.id,
          actor_name: effectiveUser.name,
          category: txHash ? 'blockchain' : 'application',
          type: 'record_verified',
          title: `Record verification checked (${outcomeLabel})`,
          description: `Verification lookup executed for "${query}".`,
          reference: query.slice(0, 28),
          tx_hash: txHash ?? null,
        });
      }
    },
    [authUser?.id, effectiveUser.name, isLiveSupabaseMode, profile?.association_id]
  );

  const resetDemoWorkspace = useCallback(() => {
    const fresh = createDefaultState();
    setState((prev) => ({
      ...prev,
      demoData: fresh.demoData,
    }));
    addToast({ variant: 'info', title: 'Demo dataset reset to initial sample records' });
  }, [addToast]);

  const value = useMemo(
    () => ({
      workspaceMode: state.workspaceMode,
      setWorkspaceMode,
      isSyncingDb,
      operators: activeWorkspace.operators,
      contributions: activeWorkspace.contributions,
      activities: activeWorkspace.activities,
      association: activeWorkspace.association,
      user: effectiveUser,
      notifications: state.notifications,
      unreadNotifications: state.unreadNotifications,
      toasts,
      addToast,
      dismissToast,
      markNotificationsRead,
      setUserRole,
      updateUserProfile,
      updateNotificationSettings,
      updateAssociation,
      registerOperator,
      toggleOperatorStatus,
      addContribution,
      logVerificationActivity,
      resetDemoWorkspace,
      refreshLiveData,
    }),
    [
      state.workspaceMode,
      setWorkspaceMode,
      isSyncingDb,
      activeWorkspace.operators,
      activeWorkspace.contributions,
      activeWorkspace.activities,
      activeWorkspace.association,
      effectiveUser,
      state.notifications,
      state.unreadNotifications,
      toasts,
      addToast,
      dismissToast,
      markNotificationsRead,
      setUserRole,
      updateUserProfile,
      updateNotificationSettings,
      updateAssociation,
      registerOperator,
      toggleOperatorStatus,
      addContribution,
      logVerificationActivity,
      resetDemoWorkspace,
      refreshLiveData,
    ]
  );

  return <LedgerContext.Provider value={value}>{children}</LedgerContext.Provider>;
};

export function useLedger(): LedgerContextValue {
  const ctx = useContext(LedgerContext);
  if (!ctx) {
    throw new Error('useLedger must be used inside LedgerProvider');
  }
  return ctx;
}
