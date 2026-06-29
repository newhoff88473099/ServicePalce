import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '@/services/supabase';
import type { Profile, Role } from '@/types';

type AuthState = {
  role: Role | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
  selectedRole: Role;
  pendingEmailConfirmation: boolean;
  setRole: (role: Role) => void;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; fullName: string; role?: Role }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loadProfile: (userId: string) => Promise<Profile>;
};

function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: row.id as string,
    role: row.role as Role,
    full_name: row.full_name as string,
    phone: (row.phone as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    state: (row.state as string | null) ?? null,
    avatar_url: (row.avatar_url as string | null) ?? null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function translateAuthError(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('rate limit') || lower.includes('email rate limit')) {
    return 'Muitas tentativas de cadastro. Aguarde alguns minutos e tente novamente.';
  }
  if (lower.includes('already registered') || lower.includes('user already registered')) {
    return 'Este e-mail já está cadastrado. Tente entrar com sua senha.';
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de entrar.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Sem conexão. Verifique sua internet e tente novamente.';
  }
  return msg;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  role: null,
  profile: null,
  session: null,
  loading: true,
  error: null,
  selectedRole: 'client',
  pendingEmailConfirmation: false,

  setRole: (role) => set({ selectedRole: role }),

  hydrate: async () => {
    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      set({ loading: false, error: error.message, session: null, profile: null, role: null });
      return;
    }
    const session = data.session;
    if (!session?.user) {
      set({ loading: false, session: null, profile: null, role: null });
      return;
    }
    const profile = await get().loadProfile(session.user.id);
    set({ loading: false, session, profile, role: profile.role });
  },

  loadProfile: async (userId) => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error) throw new Error(error.message);
    return mapProfile(data);
  },

  login: async (email, password) => {
    set({ loading: true, error: null, pendingEmailConfirmation: false });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session?.user) {
      set({ loading: false, error: translateAuthError(error?.message ?? 'Não foi possível entrar.') });
      return;
    }
    const profile = await get().loadProfile(data.session.user.id);
    set({ loading: false, session: data.session, profile, role: profile.role });
  },

  register: async ({ email, password, fullName, role }) => {
    set({ loading: true, error: null, pendingEmailConfirmation: false });
    const nextRole = role ?? get().selectedRole;
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      set({ loading: false, error: translateAuthError(error.message) });
      return;
    }
    if (!data.user) {
      set({ loading: false, error: 'Não foi possível criar a conta.' });
      return;
    }
    // No session → email confirmation is required
    if (!data.session) {
      set({ loading: false, pendingEmailConfirmation: true });
      return;
    }
    // Session available → email confirmation disabled, proceed
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      role: nextRole,
      full_name: fullName,
    });
    if (profileError) {
      set({ loading: false, error: profileError.message });
      return;
    }
    const profile = await get().loadProfile(data.user.id);
    set({ loading: false, session: data.session, profile, role: profile.role });
  },

  signInWithGoogle: async () => {
    set({ loading: true, error: null, pendingEmailConfirmation: false });
    const redirectTo = Linking.createURL('/');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data.url) {
      set({ loading: false, error: error?.message ?? 'Não foi possível iniciar o login com Google.' });
      return;
    }
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') {
      set({ loading: false });
      return;
    }
    const code = new URL(result.url).searchParams.get('code');
    if (!code) {
      set({ loading: false, error: 'Autenticação cancelada ou inválida.' });
      return;
    }
    const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError || !exchangeData.session?.user) {
      set({ loading: false, error: exchangeError?.message ?? 'Erro ao autenticar com Google.' });
      return;
    }
    const userId = exchangeData.session.user.id;
    let profile: Profile;
    try {
      profile = await get().loadProfile(userId);
    } catch {
      // First Google sign-in — create profile from Google metadata
      const googleName =
        (exchangeData.session.user.user_metadata?.full_name as string | undefined) ??
        exchangeData.session.user.email?.split('@')[0] ??
        'Usuário';
      const googleAvatar =
        (exchangeData.session.user.user_metadata?.avatar_url as string | undefined) ?? null;
      const nextRole = get().selectedRole;
      const { error: profileError } = await supabase.from('profiles').insert({
        id: userId,
        role: nextRole,
        full_name: googleName,
        avatar_url: googleAvatar,
      });
      if (profileError) {
        set({ loading: false, error: profileError.message });
        return;
      }
      profile = await get().loadProfile(userId);
    }
    set({ loading: false, session: exchangeData.session, profile, role: profile.role });
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null, role: null, selectedRole: 'client', loading: false, error: null, pendingEmailConfirmation: false });
  },
}));
