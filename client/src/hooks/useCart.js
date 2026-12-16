import { useContext } from 'react';
import { CartContext } from '../contexts/CartContext.jsx';

export function useCart() {
  return useContext(CartContext);
}

export default useCart;
