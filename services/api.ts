import { supabase } from '@/services/supabase';
import type {
  Order,
  OrderDetail,
  OrderStatusGroup,
  Plan,
  ProfessionalWithProfile,
  ReviewWithAuthor,
  Service,
  WalletTransaction,
} from '@/types';

function toNum(v: unknown) {
  return Number(v ?? 0);
}

function mapProfessional(row: Record<string, any>): ProfessionalWithProfile {
  const profiles = row.profiles as { full_name: string; avatar_url: string | null } | null;
  const services = row.services as { title: string; icon: string | null } | null;
  return {
    id: row.id,
    user_id: row.user_id,
    service_id: row.service_id ?? null,
    bio: row.bio ?? null,
    hourly_rate: toNum(row.hourly_rate),
    rating: toNum(row.rating),
    review_count: Number(row.review_count ?? 0),
    available: row.available ?? true,
    latitude: row.latitude ?? null,
    longitude: row.longitude ?? null,
    last_location_at: row.last_location_at ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    profile: {
      full_name: profiles?.full_name ?? 'Profissional',
      avatar_url: profiles?.avatar_url ?? null,
    },
    service: services ? { title: services.title, icon: services.icon ?? null } : null,
  };
}

function mapOrder(row: Record<string, any>): Order {
  return {
    id: row.id,
    client_id: row.client_id,
    professional_id: row.professional_id ?? null,
    service_id: row.service_id,
    title: row.title,
    description: row.description ?? null,
    address: row.address ?? null,
    scheduled_at: row.scheduled_at ?? null,
    price: toNum(row.price),
    status: row.status,
    cancelled_at: row.cancelled_at ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapReview(row: Record<string, any>): ReviewWithAuthor {
  const profiles = row.profiles as { full_name: string } | null;
  return {
    id: row.id,
    order_id: row.order_id,
    client_id: row.client_id,
    professional_id: row.professional_id,
    rating: row.rating,
    comment: row.comment ?? null,
    created_at: row.created_at,
    author_name: profiles?.full_name ?? 'Cliente',
  };
}

function statusGroupFilter(group: OrderStatusGroup): string[] {
  if (group === 'ongoing') return ['pending', 'accepted'];
  if (group === 'active') return ['in_progress'];
  return ['completed'];
}

const PLANS: Plan[] = [
  { id: '3h', hours: 3, price: 650 },
  { id: '6h', hours: 6, price: 1200, popular: true },
  { id: '12h', hours: 12, price: 2000 },
];

export const api = {
  async getServices(): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('title');
    if (error) throw new Error(error.message);
    return data ?? [];
  },

  async getProfessionals(): Promise<ProfessionalWithProfile[]> {
    const { data, error } = await supabase
      .from('professional_profiles')
      .select('*, profiles(full_name, avatar_url), services(title, icon)')
      .eq('available', true)
      .order('rating', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapProfessional);
  },

  async getProfessionalsNearby(_lat: number, _lng: number): Promise<ProfessionalWithProfile[]> {
    const all = await api.getProfessionals();
    return all
      .filter((p) => p.latitude !== null && p.longitude !== null)
      .map((p) => ({ ...p, distance: 'Próximo ao dispositivo' }));
  },

  async getProfessional(id: string): Promise<ProfessionalWithProfile> {
    const { data, error } = await supabase
      .from('professional_profiles')
      .select('*, profiles(full_name, avatar_url), services(title, icon)')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    return mapProfessional(data);
  },

  async getProfessionalForService(serviceId: string): Promise<ProfessionalWithProfile | null> {
    const { data, error } = await supabase
      .from('professional_profiles')
      .select('*, profiles(full_name, avatar_url), services(title, icon)')
      .eq('service_id', serviceId)
      .eq('available', true)
      .order('rating', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapProfessional(data) : null;
  },

  async getOrders(group?: OrderStatusGroup): Promise<Order[]> {
    let query = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (group) query = query.in('status', statusGroupFilter(group));
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOrder);
  },

  async getOrderById(id: string): Promise<OrderDetail> {
    const { data, error } = await supabase
      .from('orders')
      .select('*, profiles!orders_client_id_fkey(full_name)')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    const profiles = (data as Record<string, any>).profiles as { full_name: string } | null;
    return {
      ...mapOrder(data),
      client_name: profiles?.full_name ?? 'Cliente',
      can_cancel: data.status === 'pending' || data.status === 'accepted',
    };
  },

  async cancelOrder(id: string): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return mapOrder(data);
  },

  async getPlans(): Promise<Plan[]> {
    return PLANS;
  },

  async getWallet(): Promise<{ available: number; pending: number; total: number; transactions: WalletTransaction[] }> {
    const { data: { user } } = await supabase.auth.getUser();
    const { data: prof, error: profError } = await supabase
      .from('professional_profiles')
      .select('id')
      .eq('user_id', user?.id)
      .single();
    if (profError) throw new Error(profError.message);

    const { data, error } = await supabase
      .from('wallet_transactions')
      .select('*')
      .eq('professional_id', prof.id)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    const transactions: WalletTransaction[] = (data ?? []).map((row) => ({
      id: row.id,
      professional_id: row.professional_id,
      order_id: row.order_id ?? null,
      label: row.label,
      amount: toNum(row.amount),
      type: row.type as 'in' | 'out',
      status: row.status,
      created_at: row.created_at,
    }));

    const available = transactions.filter((t) => t.status === 'available').reduce((s, t) => s + t.amount, 0);
    const pending = transactions.filter((t) => t.status === 'pending').reduce((s, t) => s + t.amount, 0);
    const total = transactions.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0);
    return { available, pending, total, transactions };
  },

  async getReviews(professionalId?: string): Promise<ReviewWithAuthor[]> {
    let query = supabase
      .from('reviews')
      .select('*, profiles!reviews_client_id_fkey(full_name)')
      .order('created_at', { ascending: false });
    if (professionalId) query = query.eq('professional_id', professionalId);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapReview);
  },
};
