import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import useAuth from '../hooks/useAuth.js';
import * as commerceService from '../services/commerceService.js';

export const CartContext = createContext({
  cartItems: [],
  cartSummary: { subtotalAmount: 0, discountAmount: 0, totalAmount: 0, currency: 'INR' },
  wishlistIds: new Set(),
  refreshCommerceState: async () => {},
  addToCart: async () => {},
  removeFromCart: async () => {},
  toggleWishlist: async () => {},
});

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({
    subtotalAmount: 0,
    discountAmount: 0,
    totalAmount: 0,
    currency: 'INR',
  });
  const [wishlistIds, setWishlistIds] = useState(new Set());

  const refreshCommerceState = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setCartSummary({ subtotalAmount: 0, discountAmount: 0, totalAmount: 0, currency: 'INR' });
      setWishlistIds(new Set());
      return;
    }

    try {
      const [cartData, wishlistData] = await Promise.all([
        commerceService.fetchCart(),
        commerceService.fetchWishlist(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(cartData.summary || { subtotalAmount: 0, discountAmount: 0, totalAmount: 0, currency: 'INR' });
      setWishlistIds(new Set((wishlistData || []).map((w) => w.ebookId)));
    } catch {
      // Ignore transient load errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCommerceState();
  }, [refreshCommerceState]);

  const addToCart = useCallback(async (ebookId, quantity = 1) => {
    const data = await commerceService.addToCart(ebookId, quantity);
    setCartItems(data.items || []);
    setCartSummary(data.summary);
    return data;
  }, []);

  const removeFromCart = useCallback(async (ebookId) => {
    const data = await commerceService.removeCartItem(ebookId);
    setCartItems(data.items || []);
    setCartSummary(data.summary);
    return data;
  }, []);

  const toggleWishlist = useCallback(
    async (ebookId) => {
      if (wishlistIds.has(ebookId)) {
        await commerceService.removeFromWishlist(ebookId);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(ebookId);
          return next;
        });
        return false;
      }
      await commerceService.addToWishlist(ebookId);
      setWishlistIds((prev) => new Set(prev).add(ebookId));
      return true;
    },
    [wishlistIds]
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartSummary,
      wishlistIds,
      refreshCommerceState,
      addToCart,
      removeFromCart,
      toggleWishlist,
    }),
    [cartItems, cartSummary, wishlistIds, refreshCommerceState, addToCart, removeFromCart, toggleWishlist]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
