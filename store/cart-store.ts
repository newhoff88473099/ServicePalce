import { create } from 'zustand';

type CartState = {
  selectedServiceId: string | null;
  setSelectedServiceId: (id: string | null) => void;
};

export const useCartStore = create<CartState>((set) => ({
  selectedServiceId: null,
  setSelectedServiceId: (id) => set({ selectedServiceId: id }),
}));
