import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Coupon, GiftCard, Product, ProductVariant } from '@/types';

function generateCartItemId(productId: string, variantId?: string): string {
  return variantId ? `${productId}::${variantId}` : productId;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  coupon: Coupon | null;
  giftCard: GiftCard | null;
  setIsOpen: (open: boolean) => void;
  addItem: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  saveForLater: (itemId: string) => void;
  moveToCart: (itemId: string) => void;
  removeSaved: (itemId: string) => void;
  applyCoupon: (coupon: Coupon | null) => void;
  applyGiftCard: (giftCard: GiftCard | null) => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  getDiscount: () => number;
  getTotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      coupon: null,
      giftCard: null,

      setIsOpen: (open) => set({ isOpen: open }),

      addItem: (product, variant, quantity = 1) => {
        const items = get().items;
        const itemId = generateCartItemId(product.id, variant?.id);
        const existingItem = items.find((item) => item.id === itemId);

        if (existingItem) {
          set({
            items: items.map((item) =>
              item.id === itemId
                ? { ...item, quantity: Math.min(item.quantity + quantity, 99) }
                : item
            ),
          });
        } else {
          const newItem: CartItem = {
            id: itemId,
            product,
            variant,
            quantity: Math.min(quantity, 99),
            isSaved: false,
          };
          set({ items: [...items, newItem] });
        }
      },

      removeItem: (itemId) => {
        set({ items: get().items.filter((item) => item.id !== itemId) });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity < 1) {
          get().removeItem(itemId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === itemId ? { ...item, quantity: Math.min(quantity, 99) } : item
          ),
        });
      },

      clearCart: () => {
        set({ items: [], coupon: null, giftCard: null });
      },

      saveForLater: (itemId) => {
        set({
          items: get().items.map((item) =>
            item.id === itemId ? { ...item, isSaved: true } : item
          ),
        });
      },

      moveToCart: (itemId) => {
        set({
          items: get().items.map((item) =>
            item.id === itemId ? { ...item, isSaved: false } : item
          ),
        });
      },

      removeSaved: (itemId) => {
        set({ items: get().items.filter((item) => item.id !== itemId) });
      },

      applyCoupon: (coupon) => set({ coupon }),

      applyGiftCard: (giftCard) => set({ giftCard }),

      getItemCount: () => {
        return get().items.reduce((count, item) => {
          if (item.isSaved) return count;
          return count + item.quantity;
        }, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((total, item) => {
          if (item.isSaved) return total;
          const itemPrice = item.variant?.price ?? item.product.price;
          return total + itemPrice * item.quantity;
        }, 0);
      },

      getDiscount: () => {
        const { coupon, getSubtotal } = get();
        if (!coupon) return 0;

        const subtotal = getSubtotal();

        if (coupon.minPurchase && subtotal < coupon.minPurchase) return 0;

        let discount = 0;
        if (coupon.type === 'percentage') {
          discount = subtotal * (coupon.value / 100);
          if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
          }
        } else {
          discount = coupon.value;
        }

        return Math.min(discount, subtotal);
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscount();
        const giftCard = get().giftCard;

        let total = subtotal - discount;

        if (giftCard) {
          total = Math.max(0, total - giftCard.balance);
        }

        return Math.max(0, total);
      },
    }),
    {
      name: 'novacommerce-cart',
      partialize: (state) => ({
        items: state.items,
        coupon: state.coupon,
        giftCard: state.giftCard,
      }),
    }
  )
);
