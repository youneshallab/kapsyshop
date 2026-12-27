'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/types';

const MAX_ITEM_QUANTITY = 20;

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  hasHydrated: boolean;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (id: string) => void;
  incrementQuantity: (id: string) => void;
  decrementQuantity: (id: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      hasHydrated: false,

      addItem: (incoming, quantity = 1) =>
        set((state) => {
          const safeQty = Math.max(1, Math.min(quantity, MAX_ITEM_QUANTITY));
          const existing = state.items.find((item) => item.id === incoming.id);

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === incoming.id
                  ? {
                      ...item,
                      quantity: Math.min(item.quantity + safeQty, MAX_ITEM_QUANTITY),
                    }
                  : item
              ),
            };
          }

          return {
            items: [...state.items, { ...incoming, quantity: safeQty }],
          };
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      incrementQuantity: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(item.quantity + 1, MAX_ITEM_QUANTITY) }
              : item
          ),
        })),

      decrementQuantity: (id) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id ? { ...item, quantity: item.quantity - 1 } : item
            )
            .filter((item) => item.quantity > 0),
        })),

      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: 'kapsy-cart',
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export const selectCartTotal = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const selectCartCount = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity, 0);
