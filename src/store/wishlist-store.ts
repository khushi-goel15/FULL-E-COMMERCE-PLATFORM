import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, WishlistCollection, WishlistItem } from '@/types';

interface WishlistStore {
  items: WishlistItem[];
  collections: WishlistCollection[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  toggleItem: (product: Product) => void;
  clearWishlist: () => void;
  createCollection: (name: string) => void;
  moveToCollection: (productId: string, collectionId: string) => void;
}

function generateId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `${timestamp}-${random}`;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      collections: [],

      addItem: (product) => {
        const existing = get().items.find((item) => item.productId === product.id);
        if (existing) return;

        const newItem: WishlistItem = {
          id: generateId(),
          productId: product.id,
          product,
          addedAt: new Date().toISOString(),
        };

        set({ items: [...get().items, newItem] });
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.productId !== productId),
          collections: get().collections.map((collection) => ({
            ...collection,
            items: collection.items.filter((item) => item.productId !== productId),
          })),
        });
      },

      isInWishlist: (productId) => {
        return get().items.some((item) => item.productId === productId);
      },

      toggleItem: (product) => {
        const exists = get().isInWishlist(product.id);
        if (exists) {
          get().removeItem(product.id);
        } else {
          get().addItem(product);
        }
      },

      clearWishlist: () => {
        set({ items: [] });
      },

      createCollection: (name) => {
        const newCollection: WishlistCollection = {
          id: generateId(),
          name,
          items: [],
          isPublic: false,
        };
        set({ collections: [...get().collections, newCollection] });
      },

      moveToCollection: (productId, collectionId) => {
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return;

        set({
          items: get().items.filter((i) => i.productId !== productId),
          collections: get().collections.map((collection) => {
            if (collection.id !== collectionId) return collection;
            const exists = collection.items.some((i) => i.productId === productId);
            if (exists) return collection;
            return {
              ...collection,
              items: [...collection.items, item],
            };
          }),
        });
      },
    }),
    {
      name: 'novacommerce-wishlist',
      partialize: (state) => ({
        items: state.items,
        collections: state.collections,
      }),
    }
  )
);
