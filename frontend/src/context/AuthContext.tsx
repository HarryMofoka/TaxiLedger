import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { IS_SUPABASE_CONFIGURED, supabase } from '../lib/supabase';

export type AccountType = 'admin' | 'operator';

export interface AssociationDirectoryItem {
  id: string;
  code: string;
  name: string;
  short_name: string;
  region: string;
}

export interface DbProfile {
  id: string;
  role: AccountType;
  association_id: string | null;
  full_name: string;
  email: string;
  title: string;
  contact_number: string;
}

export interface SignUpAssociationInput {
  accountType: 'admin';
  email: string;
  password: string;
  fullName: string;
  contactNumber: string;
  associationName: string;
  registrationNumber?: string;
  region?: string;
}

export interface SignUpOperatorInput {
  accountType: 'operator';
  email: string;
  password: string;
  fullName: string;
  contactNumber: string;
  associationId: string;
  operatorCode?: string;
  vehicleReg?: string;
  route?: string;
}

export type SignUpInput = SignUpAssociationInput | SignUpOperatorInput;

interface AuthResult {
  ok: boolean;
  needsEmailConfirmation?: boolean;
  error?: string;
}

interface AuthContextValue {
  isConfigured: boolean;
  isLoading: boolean;
  session: Session | null;
  authUser: User | null;
  profile: DbProfile | null;
  operatorRecordId: string | null;
  directory: AssociationDirectoryItem[];
  refreshProfile: () => Promise<void>;
  refreshDirectory: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(IS_SUPABASE_CONFIGURED);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<DbProfile | null>(null);
  const [operatorRecordId, setOperatorRecordId] = useState<string | null>(null);
  const [directory, setDirectory] = useState<AssociationDirectoryItem[]>([]);

  const refreshDirectory = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('association_directory')
      .select('id, code, name, short_name, region')
      .order('name', { ascending: true });
    if (Array.isArray(data)) {
      setDirectory(data as AssociationDirectoryItem[]);
    }
  }, []);

  const loadUserProfile = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data: prof } = await supabase
      .from('profiles')
      .select('id, role, association_id, full_name, email, title, contact_number')
      .eq('id', userId)
      .maybeSingle();

    if (prof) {
      setProfile(prof as DbProfile);
      if (prof.role === 'operator') {
        const { data: opRow } = await supabase
          .from('operators')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();
        setOperatorRecordId((opRow as { id?: string } | null)?.id ?? null);
      } else {
        setOperatorRecordId(null);
      }
    } else {
      setProfile(null);
      setOperatorRecordId(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await loadUserProfile(session.user.id);
    }
  }, [loadUserProfile, session?.user?.id]);

  useEffect(() => {
    void refreshDirectory();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      if (data.session?.user?.id) {
        await loadUserProfile(data.session.user.id);
      }
      if (mounted) setIsLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user?.id) {
        void loadUserProfile(nextSession.user.id);
      } else {
        setProfile(null);
        setOperatorRecordId(null);
      }
      void refreshDirectory();
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadUserProfile, refreshDirectory]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
      };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user?.id) {
      await loadUserProfile(data.user.id);
    }
    return { ok: true };
  }, [loadUserProfile]);

  const signUp = useCallback(
    async (input: SignUpInput): Promise<AuthResult> => {
      if (!supabase) {
        return {
          ok: false,
          error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
        };
      }

      const metadata =
        input.accountType === 'admin'
          ? {
              account_type: 'admin',
              full_name: input.fullName.trim(),
              contact_number: input.contactNumber.trim(),
              association_name: input.associationName.trim(),
              association_short_name: input.associationName.trim().slice(0, 26),
              registration_number: input.registrationNumber?.trim() || '',
              region: input.region?.trim() || 'South Africa',
            }
          : {
              account_type: 'operator',
              full_name: input.fullName.trim(),
              contact_number: input.contactNumber.trim(),
              association_id: input.associationId,
              operator_code: input.operatorCode?.trim().toUpperCase() || '',
              vehicle_reg: input.vehicleReg?.trim().toUpperCase() || '',
              route: input.route?.trim() || '',
            };

      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
          data: metadata,
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      await refreshDirectory();

      if (data.session && data.user?.id) {
        await loadUserProfile(data.user.id);
        return { ok: true, needsEmailConfirmation: false };
      }

      return { ok: true, needsEmailConfirmation: true };
    },
    [loadUserProfile, refreshDirectory]
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
    setOperatorRecordId(null);
  }, []);

  const value = useMemo(
    () => ({
      isConfigured: IS_SUPABASE_CONFIGURED,
      isLoading,
      session,
      authUser: session?.user ?? null,
      profile,
      operatorRecordId,
      directory,
      refreshProfile,
      refreshDirectory,
      signIn,
      signUp,
      signOut,
    }),
    [
      isLoading,
      session,
      profile,
      operatorRecordId,
      directory,
      refreshProfile,
      refreshDirectory,
      signIn,
      signUp,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
