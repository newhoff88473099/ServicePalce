# Supabase Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Service Place mock data with Supabase Auth, Supabase database queries, working order actions, and GPS-centered map behavior.

**Architecture:** The Expo app will talk directly to Supabase using the publishable client key and RLS-protected public tables. Auth state lives in Zustand, data fetching stays behind `services/api.ts`, and screens keep using TanStack Query while switching from mock arrays to Supabase calls.

**Tech Stack:** Expo SDK 54, React Native, Expo Router, Zustand, TanStack Query, `@supabase/supabase-js`, `react-native-url-polyfill`, `expo-location`, Supabase Postgres, Supabase Auth, RLS.

---

## References Checked

- Supabase React Native Auth quickstart: install `@supabase/supabase-js`, `@react-native-async-storage/async-storage`, `react-native-url-polyfill`; initialize client with `AsyncStorage`, `processLock`, `persistSession`, and `detectSessionInUrl: false`.
- Supabase RLS guide: enable RLS on exposed public tables and use `auth.uid()` ownership predicates.
- Expo SDK 54 Location docs: install with `npx expo install expo-location`, request foreground permission, then call `Location.getCurrentPositionAsync`.

## File Map

- Create `services/supabase.ts`: Supabase client initialized from Expo public environment variables.
- Create `.env.example`: documents required Supabase environment keys without secrets.
- Create `supabase/schema.sql`: complete schema, seed services, RLS policies, and helper trigger functions.
- Modify `package.json` and `package-lock.json`: add Supabase and location packages.
- Modify `types.ts`: replace mock-only statuses and add Supabase-shaped domain types.
- Modify `store/auth-store.ts`: replace mock token with Supabase session/profile logic.
- Modify `app/_layout.tsx`: hydrate Supabase session before routing.
- Modify `app/index.tsx`: route from real profile role.
- Modify `app/(auth)/login.tsx`: real Supabase sign-in.
- Modify `app/(auth)/register.tsx`: real Supabase sign-up plus profile creation.
- Modify `services/api.ts`: replace `mock-data` imports with Supabase queries/mutations.
- Modify `app/(client)/orders.tsx`: status groups from Supabase and cancel/details actions.
- Create `app/(client)/order/[id].tsx`: order detail screen.
- Modify `app/(client)/_layout.tsx`: hide/detail route registration.
- Modify `components/order-card.tsx`: accept action callbacks and render status-aware controls.
- Modify `app/(client)/map.tsx`: foreground location permission, map centered on device GPS, nearby professionals from Supabase.
- Modify `app/(client)/home.tsx`, `app/(client)/service/[id].tsx`, `app/(freelancer)/home.tsx`, `app/(freelancer)/wallet.tsx`, `app/(freelancer)/profile.tsx`: use updated API outputs and loading/error/empty states.
- Remove `services/mock-data.ts` only after no imports remain.

## Task 1: Install Runtime Dependencies

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Install Supabase and location dependencies**

Run:

```powershell
$env:npm_config_cache="C:\Users\newto\OneDrive\Área de Trabalho\ServicePlace\.npm-cache"
npx expo install @supabase/supabase-js react-native-url-polyfill expo-location
```

Expected: packages install without changing the app away from Expo SDK 54.

- [ ] **Step 2: Verify dependency compatibility**

Run:

```powershell
npx expo-doctor
```

Expected: `18/18 checks passed. No issues detected!`

- [ ] **Step 3: Commit dependencies**

Run:

```powershell
git add package.json package-lock.json
git commit -m "chore: add supabase and location dependencies"
```

## Task 2: Add Supabase Environment and Client

**Files:**
- Create: `.env.example`
- Create: `services/supabase.ts`
- Modify: `.gitignore`

- [ ] **Step 1: Create `.env.example`**

Create:

```env
EXPO_PUBLIC_SUPABASE_URL=https://mnzunkontmeafgeeacgv.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=replace-with-your-publishable-key
```

- [ ] **Step 2: Ensure `.env` is ignored**

Add to `.gitignore`:

```gitignore
.env
.env.local
```

- [ ] **Step 3: Create `services/supabase.ts`**

Use:

```ts
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Configure EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    lock: processLock,
  },
});

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
```

- [ ] **Step 4: Create local `.env` manually**

Create a local `.env` with:

```env
EXPO_PUBLIC_SUPABASE_URL=https://mnzunkontmeafgeeacgv.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_z_qm-ji_SE_etblOuUFjmA_K-6gATc1
```

Do not commit `.env`.

- [ ] **Step 5: Verify TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: no TypeScript errors.

- [ ] **Step 6: Commit client setup**

Run:

```powershell
git add .gitignore .env.example services/supabase.ts
git commit -m "chore: configure supabase client"
```

## Task 3: Create Supabase Schema and RLS SQL

**Files:**
- Create: `supabase/schema.sql`

- [ ] **Step 1: Create `supabase/schema.sql`**

Use this SQL:

```sql
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('client', 'freelancer')),
  full_name text not null,
  phone text,
  city text,
  state text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  icon text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.professional_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id),
  bio text,
  hourly_rate numeric(10,2) not null default 0,
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  available boolean not null default true,
  latitude double precision,
  longitude double precision,
  last_location_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id),
  professional_id uuid references public.professional_profiles(id),
  service_id uuid not null references public.services(id),
  title text not null,
  description text,
  address text,
  scheduled_at timestamptz,
  price numeric(10,2) not null default 0,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'in_progress', 'completed', 'cancelled')),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  client_id uuid not null references public.profiles(id),
  professional_id uuid not null references public.professional_profiles(id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  order_id uuid references public.orders(id),
  label text not null,
  amount numeric(10,2) not null,
  type text not null check (type in ('in', 'out')),
  status text not null check (status in ('available', 'pending', 'withdrawn', 'failed')),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists professional_profiles_set_updated_at on public.professional_profiles;
create trigger professional_profiles_set_updated_at before update on public.professional_profiles
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.professional_profiles enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.wallet_transactions enable row level security;

create policy "profiles_select_own" on public.profiles
for select to authenticated
using ((select auth.uid()) = id);

create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check ((select auth.uid()) = id);

create policy "profiles_update_own" on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "services_select_active" on public.services
for select to authenticated
using (active = true);

create policy "professional_profiles_select_available" on public.professional_profiles
for select to authenticated
using (available = true or user_id = (select auth.uid()));

create policy "professional_profiles_insert_own" on public.professional_profiles
for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "professional_profiles_update_own" on public.professional_profiles
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "orders_select_participants" on public.orders
for select to authenticated
using (
  client_id = (select auth.uid())
  or professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
);

create policy "orders_insert_client_own" on public.orders
for insert to authenticated
with check (client_id = (select auth.uid()));

create policy "orders_update_client_cancel" on public.orders
for update to authenticated
using (client_id = (select auth.uid()) and status in ('pending', 'accepted'))
with check (client_id = (select auth.uid()) and status in ('cancelled', 'pending', 'accepted'));

create policy "orders_update_professional_status" on public.orders
for update to authenticated
using (
  professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
)
with check (
  professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
);

create policy "reviews_select_authenticated" on public.reviews
for select to authenticated
using (true);

create policy "reviews_insert_client_completed_order" on public.reviews
for insert to authenticated
with check (
  client_id = (select auth.uid())
  and exists (
    select 1 from public.orders
    where id = order_id
      and client_id = (select auth.uid())
      and status = 'completed'
  )
);

create policy "wallet_select_professional_own" on public.wallet_transactions
for select to authenticated
using (
  professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
);

insert into public.services (title, slug, description, icon)
values
  ('Eletricista', 'eletricista', 'Instalacoes, reparos e manutencao eletrica.', 'Zap'),
  ('Antenista', 'antenista', 'Instalacao e ajuste de antenas.', 'Radio'),
  ('Limpeza', 'limpeza', 'Diaristas e limpeza pesada.', 'Sparkles'),
  ('Ar-condicionado', 'ar-condicionado', 'Instalacao, limpeza e conserto.', 'Wind'),
  ('Encanamento', 'encanamento', 'Vazamentos, torneiras e tubulacoes.', 'Wrench'),
  ('Marcenaria', 'marcenaria', 'Moveis planejados e pequenos reparos.', 'Hammer')
on conflict (slug) do update
set title = excluded.title,
    description = excluded.description,
    icon = excluded.icon,
    active = true;
```

- [ ] **Step 2: Apply SQL in Supabase**

Open Supabase Dashboard > SQL Editor, paste the full SQL, and run it.

Expected: the SQL completes without errors and the six tables appear in Table Editor.

- [ ] **Step 3: Verify catalog data**

Run in SQL Editor:

```sql
select slug, title from public.services order by slug;
```

Expected: six service rows.

- [ ] **Step 4: Commit schema**

Run:

```powershell
git add supabase/schema.sql
git commit -m "db: add service place supabase schema"
```

## Task 4: Update App Types for Supabase Data

**Files:**
- Modify: `types.ts`

- [ ] **Step 1: Replace `types.ts` with Supabase-ready types**

Use:

```ts
export type Role = 'client' | 'freelancer';

export type ServiceCategory = {
  id: string;
  title: string;
  icon: string;
  description: string;
};

export type Professional = {
  id: string;
  userId: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  price: number;
  distance: string;
  bio: string;
  avatar: string;
  latitude: number | null;
  longitude: number | null;
};

export type OrderStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
export type OrderStatusGroup = 'ongoing' | 'active' | 'done';

export type Order = {
  id: string;
  title: string;
  description: string;
  category: string;
  professional: string;
  date: string | null;
  price: number;
  status: OrderStatus;
  address: string;
};

export type OrderDetail = Order & {
  clientName: string;
  serviceId: string;
  professionalId: string | null;
  canCancel: boolean;
};

export type Plan = {
  id: string;
  hours: number;
  price: number;
  popular?: boolean;
};

export type WalletTransaction = {
  id: string;
  label: string;
  date: string;
  amount: number;
  type: 'in' | 'out';
  status: string;
};

export type Review = {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
};

export type Profile = {
  id: string;
  role: Role;
  fullName: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  avatarUrl: string | null;
};
```

- [ ] **Step 2: Verify TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: current screens fail where old statuses are still expected. Those failures are resolved in later tasks.

## Task 5: Replace Mock Auth With Supabase Auth Store

**Files:**
- Modify: `store/auth-store.ts`
- Modify: `app/_layout.tsx`
- Modify: `app/index.tsx`

- [ ] **Step 1: Replace `store/auth-store.ts`**

Use:

```ts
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
  setRole: (role: Role) => void;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; fullName: string; role?: Role }) => Promise<void>;
  logout: () => Promise<void>;
  loadProfile: (userId: string) => Promise<Profile>;
};

function mapProfile(row: any): Profile {
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    phone: row.phone,
    city: row.city,
    state: row.state,
    avatarUrl: row.avatar_url,
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  role: null,
  profile: null,
  session: null,
  loading: true,
  error: null,
  selectedRole: 'client',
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
    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session?.user) {
      set({ loading: false, error: error?.message ?? 'Nao foi possivel entrar.' });
      return;
    }
    const profile = await get().loadProfile(data.session.user.id);
    set({ loading: false, session: data.session, profile, role: profile.role });
  },
  register: async ({ email, password, fullName, role }) => {
    set({ loading: true, error: null });
    const nextRole = role ?? get().selectedRole;
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error || !data.user) {
      set({ loading: false, error: error?.message ?? 'Nao foi possivel criar a conta.' });
      return;
    }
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
  logout: async () => {
    await supabase.auth.signOut();
    set({ session: null, profile: null, role: null, selectedRole: 'client', loading: false, error: null });
  },
}));
```

- [ ] **Step 2: Update `app/index.tsx`**

Use:

```tsx
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '@/store/auth-store';
import { colors } from '@/theme';

export default function Index() {
  const { session, role, loading } = useAuthStore();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) return <Redirect href="/(onboarding)/slides" />;
  return <Redirect href={role === 'freelancer' ? '/(freelancer)/home' : '/(client)/home'} />;
}
```

- [ ] **Step 3: Keep `app/_layout.tsx` hydration call**

Ensure it contains:

```ts
useEffect(() => {
  hydrate().finally(() => SplashScreen.hideAsync());
}, [hydrate]);
```

- [ ] **Step 4: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: auth screen call-site errors remain until Task 6.

- [ ] **Step 5: Commit auth store**

Run:

```powershell
git add store/auth-store.ts app/_layout.tsx app/index.tsx types.ts
git commit -m "feat: use supabase auth state"
```

## Task 6: Wire Login and Register Screens to Supabase

**Files:**
- Modify: `app/(auth)/login.tsx`
- Modify: `app/(auth)/register.tsx`
- Modify: `app/(onboarding)/welcome.tsx`
- Modify: `app/(onboarding)/role-select.tsx`

- [ ] **Step 1: Update role selection call sites**

Replace calls to `setRole` with the existing `setRole` function from the new store. The function still exists and sets the selected registration role.

- [ ] **Step 2: Update login submit**

In `app/(auth)/login.tsx`, call:

```ts
await login(email.trim(), password);
const nextRole = useAuthStore.getState().role;
router.replace(nextRole === 'freelancer' ? '/(freelancer)/home' : '/(client)/home');
```

Render store errors:

```tsx
{!!storeError && <Text selectable style={styles.error}>{storeError}</Text>}
```

- [ ] **Step 3: Update register submit**

In `app/(auth)/register.tsx`, call:

```ts
await register({ email: email.trim(), password, fullName: name.trim() });
const nextRole = useAuthStore.getState().role;
router.replace(nextRole === 'freelancer' ? '/(freelancer)/home' : '/(client)/home');
```

- [ ] **Step 4: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: no auth-related TypeScript errors.

- [ ] **Step 5: Manual auth test**

Run:

```powershell
npm start -- --clear
```

Expected: registering a new email creates an Auth user and a matching row in `profiles`.

- [ ] **Step 6: Commit auth screens**

Run:

```powershell
git add "app/(auth)/login.tsx" "app/(auth)/register.tsx" "app/(onboarding)/welcome.tsx" "app/(onboarding)/role-select.tsx"
git commit -m "feat: connect auth screens to supabase"
```

## Task 7: Replace `services/api.ts` With Supabase Queries

**Files:**
- Modify: `services/api.ts`

- [ ] **Step 1: Replace API implementation**

Use:

```ts
import { supabase } from '@/services/supabase';
import type { Order, OrderDetail, OrderStatusGroup, Professional, Review, ServiceCategory, WalletTransaction } from '@/types';

function initials(name: string) {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

function toNumber(value: unknown) {
  return Number(value ?? 0);
}

function mapService(row: any): ServiceCategory {
  return {
    id: row.id,
    title: row.title,
    icon: row.icon ?? 'Wrench',
    description: row.description ?? '',
  };
}

function mapProfessional(row: any): Professional {
  const profileName = row.profiles?.full_name ?? 'Profissional';
  return {
    id: row.id,
    userId: row.user_id,
    name: profileName,
    category: row.services?.title ?? 'Servico',
    rating: toNumber(row.rating),
    reviews: Number(row.review_count ?? 0),
    price: toNumber(row.hourly_rate),
    distance: 'Perto de voce',
    bio: row.bio ?? '',
    avatar: initials(profileName),
    latitude: row.latitude,
    longitude: row.longitude,
  };
}

function mapOrder(row: any): Order {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    category: row.services?.title ?? 'Servico',
    professional: row.professional_profiles?.profiles?.full_name ?? 'A definir',
    date: row.scheduled_at,
    price: toNumber(row.price),
    status: row.status,
    address: row.address ?? '',
  };
}

function statusGroupToStatuses(group: OrderStatusGroup) {
  if (group === 'ongoing') return ['pending', 'accepted'];
  if (group === 'active') return ['in_progress'];
  return ['completed'];
}

export const api = {
  async getServices() {
    const { data, error } = await supabase.from('services').select('*').eq('active', true).order('title');
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapService);
  },
  async getProfessionals() {
    const { data, error } = await supabase
      .from('professional_profiles')
      .select('*, profiles(full_name), services(title)')
      .eq('available', true)
      .order('rating', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapProfessional);
  },
  async getProfessionalsNearby(latitude: number, longitude: number) {
    const professionals = await api.getProfessionals();
    return professionals
      .filter((professional) => professional.latitude !== null && professional.longitude !== null)
      .map((professional) => ({ ...professional, distance: 'Proximo ao dispositivo' }));
  },
  async getProfessional(id: string) {
    const { data, error } = await supabase
      .from('professional_profiles')
      .select('*, profiles(full_name), services(title)')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    return mapProfessional(data);
  },
  async getOrders(group?: OrderStatusGroup) {
    let query = supabase
      .from('orders')
      .select('*, services(title), professional_profiles(profiles(full_name))')
      .order('created_at', { ascending: false });
    if (group) query = query.in('status', statusGroupToStatuses(group));
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrder);
  },
  async getOrderById(id: string): Promise<OrderDetail> {
    const { data, error } = await supabase
      .from('orders')
      .select('*, services(title), profiles!orders_client_id_fkey(full_name), professional_profiles(id, profiles(full_name))')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    const order = mapOrder(data);
    return {
      ...order,
      clientName: data.profiles?.full_name ?? 'Cliente',
      serviceId: data.service_id,
      professionalId: data.professional_id,
      canCancel: data.status === 'pending' || data.status === 'accepted',
    };
  },
  async cancelOrder(id: string) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
      .eq('id', id)
      .select('*, services(title), professional_profiles(profiles(full_name))')
      .single();
    if (error) throw new Error(error.message);
    return mapOrder(data);
  },
  async getWallet() {
    const { data: professional, error: professionalError } = await supabase
      .from('professional_profiles')
      .select('id')
      .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
      .single();
    if (professionalError) throw new Error(professionalError.message);
    const { data, error } = await supabase
      .from('wallet_transactions')
      .select('*')
      .eq('professional_id', professional.id)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    const transactions: WalletTransaction[] = (data ?? []).map((item) => ({
      id: item.id,
      label: item.label,
      date: item.created_at,
      amount: toNumber(item.amount),
      type: item.type,
      status: item.status,
    }));
    const available = transactions.filter((item) => item.status === 'available').reduce((sum, item) => sum + item.amount, 0);
    const pending = transactions.filter((item) => item.status === 'pending').reduce((sum, item) => sum + item.amount, 0);
    const total = transactions.filter((item) => item.type === 'in').reduce((sum, item) => sum + item.amount, 0);
    return { available, pending, total, transactions };
  },
  async getReviews(professionalId?: string) {
    let query = supabase.from('reviews').select('*, profiles!reviews_client_id_fkey(full_name)').order('created_at', { ascending: false });
    if (professionalId) query = query.eq('professional_id', professionalId);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map((review): Review => ({
      id: review.id,
      author: review.profiles?.full_name ?? 'Cliente',
      rating: review.rating,
      date: review.created_at,
      text: review.comment ?? '',
    }));
  },
};
```

- [ ] **Step 2: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: status group errors remain in `orders.tsx` until Task 8.

- [ ] **Step 3: Commit API layer**

Run:

```powershell
git add services/api.ts types.ts
git commit -m "feat: query service place data from supabase"
```

## Task 8: Make Order Lists, Details, and Cancel Work

**Files:**
- Modify: `components/order-card.tsx`
- Modify: `app/(client)/orders.tsx`
- Create: `app/(client)/order/[id].tsx`
- Modify: `app/(client)/_layout.tsx`

- [ ] **Step 1: Update `OrderCard` props**

Add optional callbacks:

```ts
onCancel?: () => void;
onDetails?: () => void;
```

Wire buttons:

```tsx
<Button title={strings.cancelBooking} variant="ghost" style={styles.button} onPress={onCancel} />
<Button title={strings.details} variant="accent" style={styles.button} onPress={onDetails} />
```

- [ ] **Step 2: Update `app/(client)/orders.tsx`**

Use `OrderStatusGroup`:

```ts
const tabs: { label: string; value: OrderStatusGroup }[] = [
  { label: strings.ongoing, value: 'ongoing' },
  { label: strings.active, value: 'active' },
  { label: strings.done, value: 'done' },
];
```

Query:

```ts
const queryClient = useQueryClient();
const orders = useQuery({ queryKey: ['orders', active], queryFn: () => api.getOrders(active) });
const cancelMutation = useMutation({
  mutationFn: api.cancelOrder,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
});
```

Actions:

```tsx
<OrderCard
  key={order.id}
  order={order}
  onCancel={() => Alert.alert('Cancelar reserva', 'Deseja cancelar esta reserva?', [
    { text: 'Voltar', style: 'cancel' },
    { text: 'Cancelar reserva', style: 'destructive', onPress: () => cancelMutation.mutate(order.id) },
  ])}
  onDetails={() => router.push(`/(client)/order/${order.id}`)}
/>
```

- [ ] **Step 3: Create `app/(client)/order/[id].tsx`**

Create:

```tsx
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { sharedStyles } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { api } from '@/services/api';
import { colors, formatCurrency, formatDate, spacing } from '@/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const order = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.getOrderById(id),
    enabled: !!id,
  });
  const cancelMutation = useMutation({
    mutationFn: api.cancelOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', id] });
      router.back();
    },
  });

  if (order.isLoading) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Carregando pedido...</Text>
      </View>
    );
  }

  if (order.isError || !order.data) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Nao foi possivel carregar este pedido.</Text>
        <Button title="Voltar" variant="ghost" onPress={() => router.back()} />
      </View>
    );
  }

  const item = order.data;

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{item.title}</Text>
      <Card style={{ gap: spacing.sm }}>
        <Text selectable style={styles.status}>Status: {item.status}</Text>
        <Text selectable style={styles.label}>Servico</Text>
        <Text selectable style={styles.value}>{item.category}</Text>
        <Text selectable style={styles.label}>Profissional</Text>
        <Text selectable style={styles.value}>{item.professional}</Text>
        <Text selectable style={styles.label}>Cliente</Text>
        <Text selectable style={styles.value}>{item.clientName}</Text>
        <Text selectable style={styles.label}>Endereco</Text>
        <Text selectable style={styles.value}>{item.address || 'Endereco nao informado'}</Text>
        <Text selectable style={styles.label}>Data</Text>
        <Text selectable style={styles.value}>{item.date ? formatDate(item.date) : 'Data nao informada'}</Text>
        <Text selectable style={styles.price}>{formatCurrency(item.price)}</Text>
      </Card>
      {item.canCancel && (
        <Button
          title={strings.cancelBooking}
          variant="accent"
          onPress={() => Alert.alert('Cancelar reserva', 'Deseja cancelar esta reserva?', [
            { text: 'Voltar', style: 'cancel' },
            { text: 'Cancelar reserva', style: 'destructive', onPress: () => cancelMutation.mutate(item.id) },
          ])}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  status: { color: colors.primary, fontWeight: '900' },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  value: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  price: { color: colors.primary, fontSize: 24, fontWeight: '900', marginTop: spacing.sm },
});
```

- [ ] **Step 4: Register hidden route**

In `app/(client)/_layout.tsx`, add:

```tsx
<Tabs.Screen name="order/[id]" options={{ href: null, title: 'Detalhes do pedido' }} />
```

- [ ] **Step 5: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: no order flow TypeScript errors.

- [ ] **Step 6: Manual order test**

Create a client user and at least one order row in Supabase. In the app, open `Meus Pedidos`, tap `Ver detalhes`, return, then tap `Cancelar reserva`.

Expected: the detail screen opens and the order status changes to `cancelled` in Supabase.

- [ ] **Step 7: Commit order flow**

Run:

```powershell
git add components/order-card.tsx "app/(client)/orders.tsx" "app/(client)/order/[id].tsx" "app/(client)/_layout.tsx"
git commit -m "feat: implement order details and cancellation"
```

## Task 9: Center Map on Device Location

**Files:**
- Modify: `app.json`
- Modify: `app/(client)/map.tsx`

- [ ] **Step 1: Add `expo-location` plugin**

In `app.json`, add plugin entry:

```json
[
  "expo-location",
  {
    "locationWhenInUsePermission": "Permita que o Service Place use sua localização para mostrar profissionais próximos."
  }
]
```

- [ ] **Step 2: Replace map location logic**

In `app/(client)/map.tsx`, use:

```ts
const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
const [permissionError, setPermissionError] = useState('');

useEffect(() => {
  async function loadLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setPermissionError('Permita o acesso à localização para ver profissionais próximos.');
      return;
    }
    const current = await Location.getCurrentPositionAsync({});
    setLocation(current.coords);
  }
  loadLocation();
}, []);
```

Query nearby professionals only when coordinates exist:

```ts
const professionals = useQuery({
  queryKey: ['professionals-nearby', location?.latitude, location?.longitude],
  queryFn: () => api.getProfessionalsNearby(location!.latitude, location!.longitude),
  enabled: !!location,
});
```

Use `initialRegion` from `location`.

- [ ] **Step 3: Run TypeScript**

Run:

```powershell
npx tsc --noEmit
```

Expected: no map TypeScript errors.

- [ ] **Step 4: Manual map test**

Run on a real phone through Expo Go. Open `Mapa`.

Expected: the OS permission prompt appears, and after permission the map centers on the phone location.

- [ ] **Step 5: Commit map**

Run:

```powershell
git add app.json "app/(client)/map.tsx"
git commit -m "feat: center map on device location"
```

## Task 10: Remove Remaining Mock Imports and Polish Data Screens

**Files:**
- Modify: `app/(client)/home.tsx`
- Modify: `app/(client)/service/[id].tsx`
- Modify: `app/(freelancer)/home.tsx`
- Modify: `app/(freelancer)/wallet.tsx`
- Modify: `app/(freelancer)/profile.tsx`
- Delete: `services/mock-data.ts`

- [ ] **Step 1: Search for mock imports**

Run:

```powershell
rg "mock-data|services/mock" app components services store
```

Expected before edits: `services/api.ts` no longer imports mocks; no screen imports mocks directly.

- [ ] **Step 2: Add loading/empty/error states to each Supabase screen**

For each TanStack Query screen, use this pattern:

```tsx
if (query.isLoading) return <Text selectable style={sharedStyles.muted}>Carregando...</Text>;
if (query.isError) return <Text selectable style={sharedStyles.muted}>Nao foi possivel carregar. Tente novamente.</Text>;
if (!query.data?.length) return <Text selectable style={sharedStyles.muted}>Nenhum resultado encontrado.</Text>;
```

- [ ] **Step 3: Delete mock file**

Delete `services/mock-data.ts` after `rg "mock-data"` returns no app imports.

- [ ] **Step 4: Run TypeScript and bundle**

Run:

```powershell
npx tsc --noEmit
$env:EXPO_NO_TELEMETRY='1'
$env:DOTSLASH_CACHE="$PWD\.dotslash-cache"
$env:LOCALAPPDATA="$PWD\.localappdata"
npx expo export --platform android --output-dir .expo-export-check --clear
```

Expected: TypeScript passes and Android bundle exports successfully.

- [ ] **Step 5: Commit mock removal**

Run:

```powershell
git add app components services store types.ts
git add -u services/mock-data.ts
git commit -m "refactor: remove mock data from app screens"
```

## Task 11: End-to-End Verification

**Files:**
- No source changes unless a verification failure exposes a bug.

- [ ] **Step 1: Run compatibility checks**

Run:

```powershell
npx expo-doctor
npx tsc --noEmit
```

Expected: Expo Doctor passes and TypeScript has no errors.

- [ ] **Step 2: Start Expo Go**

Run:

```powershell
$env:DOTSLASH_CACHE="$PWD\.dotslash-cache"
$env:LOCALAPPDATA="$PWD\.localappdata"
npm start -- --clear
```

Expected: QR code opens in Expo Go SDK 54.

- [ ] **Step 3: Verify client flow**

On phone:

1. Register as client.
2. Open home.
3. Open orders.
4. Open order details.
5. Cancel a pending or accepted order.
6. Open map and grant location permission.

Expected: Supabase `profiles` has the user, orders are read from Supabase, cancellation updates Supabase, and the map centers on device GPS.

- [ ] **Step 4: Verify freelancer flow**

On phone:

1. Register as freelancer.
2. Create or manually insert a matching `professional_profiles` row.
3. Open freelancer home.
4. Open wallet.
5. Open profile.

Expected: screens load Supabase data or show friendly empty states.

- [ ] **Step 5: Commit verification fixes**

If fixes were needed:

```powershell
git add app components services store types.ts app.json package.json package-lock.json
git commit -m "fix: stabilize supabase app flows"
```

If no fixes were needed, do not create an empty commit.

## Self-Review

- Spec coverage: Auth, profiles, schema, RLS, real service/professional/order data, cancellation, order details, wallet, reviews, GPS map, and mock removal are each covered by tasks.
- Red-flag scan: every task has concrete files, commands, and implementation details.
- Type consistency: status groups use `OrderStatusGroup`; database statuses use `OrderStatus`; Supabase API returns app-shaped `Order`, `Professional`, `ServiceCategory`, `Review`, and wallet objects.
