import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { INITIAL_STORE_DATA, type MenuJsonPayload } from '../data/initialStore.ts';
import type {
  Branch,
  CartItem,
  Category,
  Language,
  Offer,
  Product,
  ProductExtra,
  ProductSize,
  RemovableIngredient,
  RestaurantSettings,
} from '../types/restaurant.ts';

export interface PublicStoreState {
  settings: RestaurantSettings;
  branches: Branch[];
  categories: Category[];
  products: Product[];
  offers: Offer[];
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  store: PublicStoreState;
  loading: boolean;
  error: string | null;
  refreshStore: (force?: boolean) => Promise<PublicStoreState>;
  lang: Language;
  setLang: (lang: Language) => void;
  currentPath: string;
  navigate: (path: string) => void;
  cart: CartItem[];
  cartCount: number;
  cartBumpKey: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  modalProduct: Product | null;
  openProductModal: (product: Product) => void;
  closeProductModal: () => void;
  addToCart: (params: {
    product: Product;
    quantity?: number;
    selectedSize?: ProductSize | null;
    selectedExtras?: ProductExtra[];
    removedIngredients?: RemovableIngredient[];
    notes?: string;
    openDrawer?: boolean;
  }) => void;
  addOfferToCart: (offer: Offer) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartItemExtras: (cartItemId: string, selectedExtras: ProductExtra[]) => void;
  updateCartItemNotes: (cartItemId: string, notes: string) => void;
  clearCart: () => void;
  toasts: ToastMessage[];
  addToast: (message: string, type?: 'success' | 'error' | 'info', durationMs?: number) => void;
  dismissToast: (id: string) => void;
}

const CART_STORAGE_KEY = 'demo_restaurant_cart_v1';
const LANG_STORAGE_KEY = 'demo_restaurant_lang_v1';

function cleanupLegacyStorageKeys(): void {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (
        key &&
        (key.includes('_customer_v') ||
          key.includes('_orders_v') ||
          key.includes('_store_cache_v') ||
          (!key.startsWith('demo_restaurant_') &&
            (key.includes('_cart_v') || key.includes('_lang_v'))))
      ) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // ignore
  }
}

cleanupLegacyStorageKeys();

const DEFAULT_PUBLIC_STORE: PublicStoreState = {
  settings: INITIAL_STORE_DATA.settings,
  branches: INITIAL_STORE_DATA.branches,
  categories: INITIAL_STORE_DATA.categories,
  products: INITIAL_STORE_DATA.products,
  offers: INITIAL_STORE_DATA.offers,
};

const StoreContext = createContext<StoreContextValue | null>(null);

function readInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      selectedExtras: Array.isArray(item.selectedExtras) ? item.selectedExtras : [],
      removedIngredients: Array.isArray(item.removedIngredients) ? item.removedIngredients : [],
      notes: typeof item.notes === 'string' ? item.notes : '',
    }));
  } catch {
    return [];
  }
}

function readInitialLang(): Language {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<PublicStoreState>(DEFAULT_PUBLIC_STORE);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);
  const storeRef = useRef<PublicStoreState>(store);
  storeRef.current = store;

  const [lang, setLangState] = useState<Language>(readInitialLang);
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search || '/';
  });
  const [cart, setCart] = useState<CartItem[]>(readInitialCart);
  const [cartBumpKey, setCartBumpKey] = useState(0);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success', durationMs = 3200) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    },
    [],
  );

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Apply white-label theme colors + document title
  useEffect(() => {
    const { settings } = store;
    const rootStyle = document.documentElement.style;
    if (settings.themeColors) {
      rootStyle.setProperty('--brand-primary', settings.themeColors.primary || '#20201E');
      rootStyle.setProperty('--brand-accent', settings.themeColors.accent || '#A52D25');
      rootStyle.setProperty('--brand-gold', settings.themeColors.gold || '#D5A451');
      rootStyle.setProperty('--brand-cream', settings.themeColors.cream || '#F6F0E5');
    }
    document.title =
      lang === 'ar'
        ? `${settings.brandNameAr} | ${settings.taglineAr}`
        : `${settings.brandNameEn} | ${settings.taglineEn}`;
  }, [store, lang]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname + window.location.search || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (normalized !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshStore = useCallback(async (_force = false): Promise<PublicStoreState> => {
    try {
      const res = await fetch('/menu.json', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as MenuJsonPayload;
        if (json && Array.isArray(json.categories) && Array.isArray(json.products)) {
          const nextState: PublicStoreState = {
            ...DEFAULT_PUBLIC_STORE,
            categories: json.categories.filter((c) => c.enabled !== false),
            products: json.products,
            offers: Array.isArray(json.offers)
              ? json.offers.filter((o) => o.active !== false)
              : DEFAULT_PUBLIC_STORE.offers,
          };
          setStore(nextState);
          storeRef.current = nextState;
          return nextState;
        }
      }
    } catch {
      // Keep bundled menu.json data when offline or static file fetch is unavailable
    }
    return storeRef.current;
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  const openProductModal = useCallback((product: Product) => {
    setModalProduct(product);
  }, []);

  const closeProductModal = useCallback(() => {
    setModalProduct(null);
  }, []);

  const addToCart = useCallback(
    (params: {
      product: Product;
      quantity?: number;
      selectedSize?: ProductSize | null;
      selectedExtras?: ProductExtra[];
      removedIngredients?: RemovableIngredient[];
      notes?: string;
      openDrawer?: boolean;
    }) => {
      const {
        product,
        quantity = 1,
        selectedSize = null,
        selectedExtras = [],
        removedIngredients = [],
        notes = '',
      } = params;

      if (!product.available) return;
      const safeQty = Math.max(1, Math.min(50, Math.floor(quantity || 1)));
      const safeNotes = notes.trim().slice(0, 200);

      const sortedExtraIds = [...selectedExtras]
        .map((e) => e.id)
        .sort()
        .join(',');
      const sortedRemovedIds = [...removedIngredients]
        .map((r) => r.id)
        .sort()
        .join(',');
      const key = `${product.id}__${selectedSize?.id ?? 'std'}__${sortedExtraIds}__${sortedRemovedIds}__${safeNotes}`;

      setCart((prev) => {
        const existingIdx = prev.findIndex((item) => item.cartItemId === key);
        if (existingIdx > -1) {
          const next = [...prev];
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: Math.min(50, next[existingIdx].quantity + safeQty),
          };
          return next;
        }
        return [
          ...prev,
          {
            cartItemId: key,
            productId: product.id,
            nameAr: product.nameAr,
            nameEn: product.nameEn,
            imageUrl: product.imageUrl,
            basePrice: product.price,
            selectedSize,
            selectedExtras,
            removedIngredients,
            quantity: safeQty,
            notes: safeNotes,
          },
        ];
      });

      setCartBumpKey((k) => k + 1);

      addToast(
        lang === 'ar' ? `تمت إضافة "${product.nameAr}" إلى السلة` : `Added "${product.nameEn}" to cart`,
        'success',
        1800,
      );
    },
    [addToast, lang],
  );

  const addOfferToCart = useCallback(
    (offer: Offer) => {
      if (!offer.active) return;
      const key = `${offer.id}__offer`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.cartItemId === key);
        if (idx > -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [
          ...prev,
          {
            cartItemId: key,
            productId: offer.id,
            nameAr: offer.titleAr,
            nameEn: offer.titleEn,
            imageUrl: offer.imageUrl,
            basePrice: offer.price,
            selectedSize: null,
            selectedExtras: [],
            removedIngredients: [],
            quantity: 1,
            notes: '',
          },
        ];
      });
      setCartBumpKey((k) => k + 1);
      addToast(
        lang === 'ar' ? `تمت إضافة "${offer.titleAr}" إلى السلة` : `Added "${offer.titleEn}" to cart`,
        'success',
        1800,
      );
    },
    [addToast, lang],
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, quantity: number) => {
    const clamped = Math.min(50, Math.floor(quantity));
    if (clamped <= 0) {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, quantity: clamped } : item)),
    );
  }, []);

  const updateCartItemExtras = useCallback((cartItemId: string, selectedExtras: ProductExtra[]) => {
    setCart((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, selectedExtras } : item)),
    );
  }, []);

  const updateCartItemNotes = useCallback((cartItemId: string, notes: string) => {
    const safeNotes = notes.slice(0, 200);
    setCart((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, notes: safeNotes } : item)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        store,
        loading,
        error,
        refreshStore,
        lang,
        setLang,
        currentPath,
        navigate,
        cart,
        cartCount,
        cartBumpKey,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        modalProduct,
        openProductModal,
        closeProductModal,
        addToCart,
        addOfferToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartItemExtras,
        updateCartItemNotes,
        clearCart,
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
