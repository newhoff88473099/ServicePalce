# Service Place: Supabase Backend Design

## Objective

Replace the current mock data layer with a real Supabase backend for Service Place. This phase covers Supabase Auth, role-based profiles, service and professional data, order workflows, wallet history, reviews, and location-aware maps using the mobile device GPS.

The app will use Supabase directly from Expo with the public anon/publishable key. Security will be enforced with Row Level Security on every exposed table.

## Selected Approach

Use Supabase directly from the Expo app.

The app will install and configure `@supabase/supabase-js`, store public configuration in Expo environment variables, and centralize Supabase access through a small client module. Existing API helpers will be rewritten to query Supabase rather than importing `mock-data`.

Edge Functions are intentionally out of scope for this phase. The schema and service layer should keep action boundaries clear so cancellation, accepting work, wallet mutations, and payments can later move into Edge Functions if needed.

## Environment Configuration

The app will use:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Only public client keys are allowed in the Expo app. Service role keys must never be stored in the mobile project.

## Authentication

Supabase Auth will replace the mock token flow.

User flows:

- Register with email and password.
- Choose role during registration: `client` or `freelancer`.
- Create a row in `profiles` after successful sign-up.
- Login restores the Supabase session.
- Logout signs out through Supabase Auth.
- App routing uses the role stored in `profiles`.

The app must not rely on user-editable auth metadata for authorization. Role and profile data live in public tables protected by RLS.

## Database Schema

### profiles

One row per `auth.users` user.

Fields:

- `id uuid primary key references auth.users(id) on delete cascade`
- `role text not null check (role in ('client', 'freelancer'))`
- `full_name text not null`
- `phone text`
- `city text`
- `state text`
- `avatar_url text`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

### services

Catalog of service categories.

Fields:

- `id uuid primary key default gen_random_uuid()`
- `title text not null`
- `slug text unique not null`
- `description text`
- `icon text`
- `active boolean not null default true`
- `created_at timestamptz not null default now()`

### professional_profiles

Public and operational data for freelancers.

Fields:

- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null unique references profiles(id) on delete cascade`
- `service_id uuid references services(id)`
- `bio text`
- `hourly_rate numeric(10,2) not null default 0`
- `rating numeric(3,2) not null default 0`
- `review_count integer not null default 0`
- `available boolean not null default true`
- `latitude double precision`
- `longitude double precision`
- `last_location_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

### orders

Bookings and work requests.

Fields:

- `id uuid primary key default gen_random_uuid()`
- `client_id uuid not null references profiles(id)`
- `professional_id uuid references professional_profiles(id)`
- `service_id uuid not null references services(id)`
- `title text not null`
- `description text`
- `address text`
- `scheduled_at timestamptz`
- `price numeric(10,2) not null default 0`
- `status text not null check (status in ('pending', 'accepted', 'in_progress', 'completed', 'cancelled'))`
- `cancelled_at timestamptz`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Status mapping in the app:

- "Em andamento": `pending` and `accepted`
- "Em curso": `in_progress`
- "Concluidos": `completed`
- Cancelled orders can be hidden by default or shown later in a separate filter.

### reviews

Reviews tied to completed orders.

Fields:

- `id uuid primary key default gen_random_uuid()`
- `order_id uuid not null unique references orders(id) on delete cascade`
- `client_id uuid not null references profiles(id)`
- `professional_id uuid not null references professional_profiles(id)`
- `rating integer not null check (rating between 1 and 5)`
- `comment text`
- `created_at timestamptz not null default now()`

### wallet_transactions

Professional wallet history.

Fields:

- `id uuid primary key default gen_random_uuid()`
- `professional_id uuid not null references professional_profiles(id) on delete cascade`
- `order_id uuid references orders(id)`
- `label text not null`
- `amount numeric(10,2) not null`
- `type text not null check (type in ('in', 'out'))`
- `status text not null check (status in ('available', 'pending', 'withdrawn', 'failed'))`
- `created_at timestamptz not null default now()`

## Row Level Security

Enable RLS on all public tables.

Policies:

- `profiles`: users can read their own profile. Users can update their own profile. Authenticated users may read minimal public profile fields only if required by professional listings.
- `services`: authenticated users can read active services. Service writes are admin-only and out of scope for the mobile app.
- `professional_profiles`: authenticated users can read available professional profiles. A freelancer can create and update only their own professional profile.
- `orders`: clients can create orders for themselves. Clients can read and cancel their own orders. Professionals can read orders assigned to them and update allowed status transitions for their own jobs.
- `reviews`: authenticated users can read reviews. A client can create a review only for their own completed order.
- `wallet_transactions`: only the professional owner can read their wallet rows. Writes are reserved for trusted backend/admin workflows; in this phase test data can be inserted manually in Supabase.

Cancellation policy:

- A client can cancel only their own order.
- Cancellation is allowed for `pending` or `accepted` orders.
- Cancellation sets `status = 'cancelled'` and `cancelled_at = now()`.

## App Data Flow

### Supabase Client

Create `services/supabase.ts` to initialize the client from Expo public env vars.

### Auth Store

Replace mock token behavior with Supabase session state:

- `signUp(email, password, role, fullName)`
- `signIn(email, password)`
- `signOut()`
- `hydrateSession()`
- `loadProfile()`

The store keeps:

- Supabase session
- user id
- profile
- role
- loading/error states

### API Service

Rewrite `services/api.ts`:

- `getServices()`
- `getProfessionalsNearby(latitude, longitude)`
- `getOrdersByStatus(statusGroup)`
- `getOrderById(id)`
- `cancelOrder(id)`
- `getWallet()`
- `getReviews(professionalId)`

The API layer should return app-shaped objects so screens stay simple.

## Order UI Behavior

"Cancelar reserva":

- Shows a confirmation prompt.
- Calls `cancelOrder(order.id)`.
- Invalidates order queries.
- Displays success or error feedback.

"Ver detalhes":

- Opens a new order detail route.
- Shows service, professional/client, status, address, date, price, and allowed actions.

## Location and Map Behavior

Install and use `expo-location`.

Flow:

- Request foreground location permission when opening the map.
- If granted, center the map on the device coordinates.
- Query nearby professional profiles using those coordinates.
- If denied, show a friendly PT-BR empty state and allow manual retry.

For phase one, distance filtering can be done in the app after fetching available professionals with coordinates. A later phase can add a PostGIS/RPC function for true radius queries.

## Error and Loading States

Every Supabase-backed screen needs:

- Loading state
- Empty state
- Error state with retry

Auth screens need user-facing PT-BR validation for invalid email, weak password, duplicate email, and wrong credentials.

## Migration Plan

Implementation should happen in this order:

1. Add Supabase and location dependencies.
2. Add environment template and Supabase client.
3. Create SQL schema and RLS policies.
4. Replace mock auth with Supabase Auth.
5. Replace service/professional/order queries.
6. Implement order detail route.
7. Implement cancel reservation mutation.
8. Implement GPS-centered map.
9. Replace wallet and review mocks.
10. Run Expo, TypeScript, Expo Doctor, and manual mobile checks.

## Acceptance Criteria

- New users can register and log in through Supabase Auth.
- Role selection controls whether the app opens client or freelancer tabs.
- Services, professionals, orders, reviews, and wallet data are read from Supabase.
- No UI screen imports mock data.
- "Cancelar reserva" changes the order status in Supabase and refreshes the list.
- "Ver detalhes" opens a real order details screen.
- The map requests GPS permission and centers on the device location.
- RLS is enabled and prevents users from reading or updating unauthorized rows.
- The app runs in Expo Go SDK 54.
