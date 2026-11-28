import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_ASSOCIATION,
  DEMO_ACTIVITIES,
  DEMO_CONTRIBUTIONS,
  DEMO_OPERATORS,
} from '../data/ledgerData';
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

const STORAGE_KEY = 'taxiledger_app_state_v1';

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
  registrationNumber: 'Not configured',
  region: 'South Africa',
  adminContactName: 'Association Administrator',
  adminContactEmail: 'admin@association.org.za',
  adminContactPhone: '',
  walletAddress: '',
  status: 'Active',
  monthlyTargetZar: null,
};

function createDefaultState(): PersistedState {
  return {
    workspaceMode: 'demo',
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
      name: 'Thabo Mokoena',
      email: 'treasury@jhbcentralta.org.za',
      role: 'admin',
      title: 'Association Administrator',
      operatorId: 'op-demo-1',
    },
    notifications: {
      txConfirmations: true,
      txFailures: true,
      newOperators: true,
      importantActivity: true,
    },
    unreadNotifications: 2,
  };
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = createDefaultState();
    return {
      workspaceMode: parsed.workspaceMode === 'live' ? 'live' : 'demo',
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
}

const LedgerContext = createContext<LedgerContextValue | null>(null);

export const LedgerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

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

  const activeKey: 'demoData' | 'liveData' =
    state.workspaceMode === 'demo' ? 'demoData' : 'liveData';
  const activeWorkspace = state[activeKey];

  const setWorkspaceMode = useCallback(
    (mode: WorkspaceMode) => {
      setState((prev) => ({ ...prev, workspaceMode: mode }));
      addToast({
        variant: 'info',
        title:
          mode === 'demo'
            ? 'Switched to Demo Workspace'
            : 'Switched to Live Workspace',
        description:
          mode === 'demo'
            ? 'Viewing clearly labelled demonstration records. Never mixed with live association data.'
            : 'Viewing live workspace records only. Demo financial records are excluded.',
      });
    },
    [addToast]
  );

  const setUserRole = useCallback(
    (role: UserRole) => {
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
          operatorId: role === 'operator' ? prev.demoData.operators[0]?.id : prev.user.operatorId,
        },
      }));
      addToast({
        variant: 'info',
        title: `Active role preview: ${roleLabels[role].title}`,
        description: 'Navigation and write permissions have been updated for this role.',
      });
    },
    [addToast]
  );

  const updateUserProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'email' | 'title'>>) => {
      setState((prev) => ({
        ...prev,
        user: { ...prev.user, ...patch },
      }));
      addToast({ variant: 'success', title: 'Account profile updated' });
    },
    [addToast]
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
      if (state.user.role !== 'admin') {
        return { ok: false, error: 'Only authorised Association Administrators can update association settings.' };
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
      addToast({ variant: 'success', title: 'Association settings saved' });
      return { ok: true };
    },
    [addToast, state.user.role]
  );

  const registerOperator = useCallback(
    (input: NewOperatorInput): { ok: boolean; operator?: Operator; error?: string } => {
      if (state.user.role !== 'admin') {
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
        actor: state.user.name,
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

      addToast({
        variant: 'success',
        title: `Operator ${newOperator.operatorCode} registered`,
        description: `${newOperator.fullName} saved to the association directory (off-chain).`,
      });

      return { ok: true, operator: newOperator };
    },
    [activeWorkspace.association.id, activeWorkspace.association.shortName, activeWorkspace.operators, addToast, state.user.name, state.user.role, state.workspaceMode]
  );

  const toggleOperatorStatus = useCallback(
    (operatorId: string): { ok: boolean; error?: string } => {
      if (state.user.role !== 'admin') {
        return { ok: false, error: 'Only authorised Association Administrators can update operator status.' };
      }
      setState((prev) => {
        const key: 'demoData' | 'liveData' = prev.workspaceMode === 'demo' ? 'demoData' : 'liveData';
        const target = prev[key].operators.find((o) => o.id === operatorId);
        if (!target) return prev;
        const nextStatus: OperatorStatus = target.status === 'Active' ? 'Inactive' : 'Active';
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
      return { ok: true };
    },
    [state.user.role]
  );

  const addContribution = useCallback(
    (input: NewContributionInput): { ok: boolean; contribution?: Contribution; error?: string } => {
      if (state.user.role !== 'admin') {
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
        recordedBy: state.user.name,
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

      const activity: ActivityEvent = {
        id: `act-${Date.now()}`,
        category: isBlockchain ? 'blockchain' : 'application',
        type: eventType,
        title:
          input.status === 'Confirmed'
            ? 'Contribution confirmed on Avalanche Fuji'
            : input.status === 'Failed'
              ? 'Contribution transaction failed'
              : 'Contribution recorded (awaiting on-chain confirmation)',
        description: `R${input.amountZar.toLocaleString('en-ZA')} (${input.contributionType}) for ${operator.fullName} (${operator.operatorCode}).`,
        actor: state.user.name,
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

      return { ok: true, contribution: record };
    },
    [activeWorkspace.association.id, activeWorkspace.association.name, activeWorkspace.contributions.length, activeWorkspace.operators, state.user.name, state.user.role, state.workspaceMode]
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
    },
    []
  );

  const resetDemoWorkspace = useCallback(() => {
    const fresh = createDefaultState();
    setState((prev) => ({
      ...prev,
      demoData: fresh.demoData,
    }));
    addToast({ variant: 'info', title: 'Demo workspace reset to initial sample records' });
  }, [addToast]);

  const value = useMemo(
    () => ({
      workspaceMode: state.workspaceMode,
      setWorkspaceMode,
      operators: activeWorkspace.operators,
      contributions: activeWorkspace.contributions,
      activities: activeWorkspace.activities,
      association: activeWorkspace.association,
      user: state.user,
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
    }),
    [
      state.workspaceMode,
      setWorkspaceMode,
      activeWorkspace.operators,
      activeWorkspace.contributions,
      activeWorkspace.activities,
      activeWorkspace.association,
      state.user,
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
