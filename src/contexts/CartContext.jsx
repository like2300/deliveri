import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);
  const [sessionId, setSessionId] = useState(null);

  const fetchCartCount = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('session_id', sessionId);

      if (error) throw error;

      const total = data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    } catch (err) {
      console.error('Error fetching cart count:', err);
    }
  }, [sessionId]);

  useEffect(() => {
    initializeSession();
  }, []);

  useEffect(() => {
    if (sessionId) {
      fetchCartCount();
    }
  }, [sessionId, fetchCartCount]);

  const initializeSession = () => {
    let sid = localStorage.getItem('sessionId');
    if (!sid) {
      sid = crypto.randomUUID();
      localStorage.setItem('sessionId', sid);
    }
    setSessionId(sid);
  };

  const updateCartCount = () => {
    if (sessionId) {
      fetchCartCount();
    }
  };

  return (
    <CartContext.Provider value={{ cartCount, updateCartCount }}>
      {children}
    </CartContext.Provider>
  );
};