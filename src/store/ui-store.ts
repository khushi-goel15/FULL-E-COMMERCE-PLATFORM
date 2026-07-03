import { create } from 'zustand';

interface UIStore {
  isSearchOpen: boolean;
  isMobileMenuOpen: boolean;
  isCartOpen: boolean;
  isCompareOpen: boolean;
  isCommandPaletteOpen: boolean;
  activeModal: string | null;
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setCartOpen: (open: boolean) => void;
  setCompareOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveModal: (modal: string | null) => void;
  toggleSearch: () => void;
  toggleMobileMenu: () => void;
  toggleCart: () => void;
}

export const useUIStore = create<UIStore>()((set, get) => ({
  isSearchOpen: false,
  isMobileMenuOpen: false,
  isCartOpen: false,
  isCompareOpen: false,
  isCommandPaletteOpen: false,
  activeModal: null,

  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open }),
  setCartOpen: (open) => set({ isCartOpen: open }),
  setCompareOpen: (open) => set({ isCompareOpen: open }),
  setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  setActiveModal: (modal) => set({ activeModal: modal }),

  toggleSearch: () => set({ isSearchOpen: !get().isSearchOpen }),
  toggleMobileMenu: () => set({ isMobileMenuOpen: !get().isMobileMenuOpen }),
  toggleCart: () => set({ isCartOpen: !get().isCartOpen }),
}));
