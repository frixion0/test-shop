import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Page = 'home' | 'product' | 'cart' | 'checkout' | 'orders' | 'auth' | 'account';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    comparePrice: number | null;
    image: string;
    stock: number;
    category: { id: string; name: string; slug: string };
  };
}

interface ShopState {
  // Navigation
  currentPage: Page;
  selectedProductId: string | null;
  navigate: (page: Page, productId?: string) => void;

  // Auth
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;

  // Cart
  cart: CartItem[];
  cartSubtotal: number;
  cartLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateCartItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  // Search & filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      // Navigation
      currentPage: 'home',
      selectedProductId: null,
      navigate: (page, productId) =>
        set({ currentPage: page, selectedProductId: productId || null }),

      // Auth
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => {
        set({ user: null, token: null, cart: [], cartSubtotal: 0 });
      },

      // Cart
      cart: [],
      cartSubtotal: 0,
      cartLoading: false,
      fetchCart: async () => {
        const { token } = get();
        if (!token) return;
        set({ cartLoading: true });
        try {
          const res = await fetch('/api/cart', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            set({ cart: data.cart, cartSubtotal: data.subtotal });
          }
        } finally {
          set({ cartLoading: false });
        }
      },
      addToCart: async (productId, quantity = 1) => {
        const { token } = get();
        if (!token) {
          set({ currentPage: 'auth' });
          return;
        }
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'add', productId, quantity }),
        });
        if (res.ok) {
          await get().fetchCart();
        }
      },
      updateCartItem: async (cartItemId, quantity) => {
        const { token } = get();
        if (!token) return;
        await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'update', productId: cartItemId, quantity }),
        });
        await get().fetchCart();
      },
      removeFromCart: async (cartItemId) => {
        const { token } = get();
        if (!token) return;
        await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'remove', productId: cartItemId }),
        });
        await get().fetchCart();
      },
      clearCart: async () => {
        const { token } = get();
        if (!token) return;
        await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'clear' }),
        });
        set({ cart: [], cartSubtotal: 0 });
      },

      // Search & filters
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      selectedCategory: null,
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      sortBy: 'createdAt',
      setSortBy: (sort) => set({ sortBy: sort }),
    }),
    {
      name: 'test-shop-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);