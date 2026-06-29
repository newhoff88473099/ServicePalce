export type Role = 'client' | 'freelancer';

// Supabase: profiles
export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
};

// Supabase: services
export type Service = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  active: boolean;
  created_at: string;
};

// Supabase: professional_profiles
export type ProfessionalProfile = {
  id: string;
  user_id: string;
  service_id?: string | null;
  bio?: string | null;
  hourly_rate: number;
  rating: number;
  review_count: number;
  available: boolean;
  latitude?: number | null;
  longitude?: number | null;
  last_location_at?: string | null;
  created_at: string;
  updated_at: string;
};

// UI join: professional_profiles + profiles + services
export type ProfessionalWithProfile = ProfessionalProfile & {
  profile: Pick<Profile, 'full_name' | 'avatar_url'>;
  service?: Pick<Service, 'title' | 'icon'> | null;
  distance?: string;
};

export type OrderStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export type OrderStatusGroup = 'ongoing' | 'active' | 'done';

// Supabase: orders
export type Order = {
  id: string;
  client_id: string;
  professional_id?: string | null;
  service_id: string;
  title: string;
  description?: string | null;
  address?: string | null;
  scheduled_at?: string | null;
  price: number;
  status: OrderStatus;
  cancelled_at?: string | null;
  created_at: string;
  updated_at: string;
};

// Joined type for order detail screen
export type OrderDetail = Order & {
  client_name: string;
  can_cancel: boolean;
};

// Supabase: reviews
export type Review = {
  id: string;
  order_id: string;
  client_id: string;
  professional_id: string;
  rating: number;
  comment?: string | null;
  created_at: string;
};

// UI join: reviews + profiles (author name)
export type ReviewWithAuthor = Review & {
  author_name: string;
};

export type WalletTransactionStatus = 'available' | 'pending' | 'withdrawn' | 'failed';

// Supabase: wallet_transactions
export type WalletTransaction = {
  id: string;
  professional_id: string;
  order_id?: string | null;
  label: string;
  amount: number;
  type: 'in' | 'out';
  status: WalletTransactionStatus;
  created_at: string;
};

// App-only (not in Supabase)
export type Plan = {
  id: string;
  hours: number;
  price: number;
  popular?: boolean;
};
