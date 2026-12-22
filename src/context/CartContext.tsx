import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  addToCartItem,
  ApiError,
  clearCartItems,
  fetchCart,
  removeCartItem,
  updateCartItemQuantity,
  type CartItem,
  type CartSummary,
} from '@/lib/api';

const EMPTY_SUMMARY: CartSummary = {
  itemCount: 0,
  subtotal: 0,
  discount: 0,
  shippingCharge: 0,
  freeShippingThreshold: 2999,
  estimatedTotal: 0,
  shippingPolicy:
    'Complimentary shipping on orders of ₹2,999 or more; flat ₹149 otherwise.',
};

interface CartContextValue {
  items: CartItem[];
  summary: CartSummary;
  itemCount: number;
  isLoading: boolean;
  mutatingItemId: number | null;
  refreshCart: () => Promise<void>;
  addToCart: (
    productId: number,
    selectedSize: string,
    quantity?: number
  ) => Promise<boolean>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [summary, setSummary] = useState<CartSummary>(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState(false);
  const [mutatingItemId, setMutatingItemId] = useState<number | null>(null);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetchCart();
      setItems(res.items);
      setSummary(res.summary);
    } catch {
      // Keep existing state on transient errors
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      void refreshCart();
    } else {
      setItems([]);
      setSummary(EMPTY_SUMMARY);
    }
  }, [isAuthenticated, user?.id, refreshCart]);

  const addToCart = useCallback(
    async (
      productId: number,
      selectedSize: string,
      quantity = 1
    ): Promise<boolean> => {
      try {
        const res = await addToCartItem({
          productId,
          selectedSize,
          quantity,
        });
        setItems(res.items);
        setSummary(res.summary);
        showToast(res.message || 'Added to your cart.', 'success');
        return true;
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Unable to add item to cart. Please try again.';
        showToast(msg, 'error');
        return false;
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    async (itemId: number, quantity: number) => {
      setMutatingItemId(itemId);
      try {
        const res = await updateCartItemQuantity(itemId, quantity);
        setItems(res.items);
        setSummary(res.summary);
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Unable to update quantity.';
        showToast(msg, 'error');
      } finally {
        setMutatingItemId(null);
      }
    },
    [showToast]
  );

  const removeItem = useCallback(
    async (itemId: number) => {
      setMutatingItemId(itemId);
      try {
        const res = await removeCartItem(itemId);
        setItems(res.items);
        setSummary(res.summary);
        showToast(res.message || 'Item removed from cart.', 'info');
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : 'Unable to remove item from cart.';
        showToast(msg, 'error');
      } finally {
        setMutatingItemId(null);
      }
    },
    [showToast]
  );

  const clearCart = useCallback(async () => {
    try {
      const res = await clearCartItems();
      setItems(res.items);
      setSummary(res.summary);
      showToast(res.message || 'Cart cleared.', 'info');
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Unable to clear cart.';
      showToast(msg, 'error');
    }
  }, [showToast]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      summary,
      itemCount: summary.itemCount,
      isLoading,
      mutatingItemId,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      summary,
      isLoading,
      mutatingItemId,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider.');
  }
  return ctx;
}
