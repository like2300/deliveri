import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useCart } from '../contexts/CartContext';

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const { updateCartCount } = useCart();

  const initializeSession = () => {
    let id = localStorage.getItem('sessionId');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('sessionId', id);
    }
    setSessionId(id);
  };

  const fetchCartItems = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          *,
          products (
            name,
            price,
            image_url
          )
        `)
        .eq('session_id', sessionId);

      if (error) throw error;

      setCartItems(data || []);
    } catch (err) {
      console.error('Error fetching cart items:', err);
    }
  }, [sessionId]);

 useEffect(() => {
   initializeSession();
 }, []);

 useEffect(() => {
   if (sessionId) {
     fetchCartItems();
   }
 }, [sessionId, fetchCartItems]);

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      await removeItem(itemId);
      return;
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity, updated_at: new Date() })
        .eq('id', itemId);

      if (error) throw error;

      setCartItems(prev => prev.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ));
      updateCartCount();
    } catch (err) {
      console.error('Error updating quantity:', err);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;

      setCartItems(prev => prev.filter(item => item.id !== itemId));
      updateCartCount();
    } catch (err) {
      console.error('Error removing item:', err);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (parseFloat(item.products.price) * item.quantity);
    }, 0);
  };
  return (
    <section className="w-full bg-white dark:bg-[#0A2025] py-9 px-4 sm:px-8">
      <h1 className="text-center text-[#191919] dark:text-white text-[28px] sm:text-[32px] font-semibold leading-[38px]">
        My Shopping Cart
      </h1>
      <div className="flex flex-col sm:flex-row items-start mt-6 sm:mt-8 gap-4 sm:gap-6">
        <div className="bg-white w-full sm:w-[800px] rounded-xl overflow-x-auto">
          <table className="w-full bg-white rounded-xl min-w-[600px]">
            <thead>
              <tr className="text-center border-b border-gray-400 w-full text-[#7f7f7f] text-sm font-medium uppercase leading-[14px] tracking-wide">
                <th className="text-left px-2 py-2">Product</th>
                <th className="px-2 py-2">Price</th>
                <th className="px-2 py-2">Quantity</th>
                <th className="px-2 py-2">Subtotal</th>
                <th className="w-7 px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {cartItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8">Your cart is empty</td>
                </tr>
              ) : (
                cartItems.map((item) => (
                  <tr key={item.id} className="text-center">
                    <td className="px-2 py-2 text-left align-top">
                      <div className="flex items-center">
                        <img
                          src={item.products.image_url}
                          alt={item.products.name}
                          className="w-[60px] sm:w-[100px] mr-2 sm:mr-4 inline-block h-[60px] sm:h-[100px] object-cover"
                        />
                        <span className="text-sm sm:text-base">{item.products.name}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2">{parseFloat(item.products.price).toFixed(2)} XAF</td>
                    <td className="p-2 mt-4 sm:mt-9 bg-white rounded-[170px] border border-[#a0a0a0] justify-around items-center flex">
                      <svg
                        width="14"
                        height="15"
                        className="cursor-pointer"
                        viewBox="0 0 14 15"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <path
                          d="M2.33398 7.5H11.6673"
                          stroke="#666666"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>
                      </svg>
                      <span className="w-6 sm:w-10 text-center text-[#191919] text-base font-normal leading-normal">
                        {item.quantity}
                      </span>
                      <svg
                        className="cursor-pointer relative"
                        width="14"
                        height="15"
                        viewBox="0 0 14 15"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <path
                          d="M2.33398 7.49998H11.6673M7.00065 2.83331V12.1666V2.83331Z"
                          stroke="#1A1A1A"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>
                      </svg>
                    </td>
                    <td className="px-2 py-2">{(parseFloat(item.products.price) * item.quantity).toFixed(2)} XAF</td>
                    <td className="px-2 py-2">
                      <svg
                        width="20"
                        className="cursor-pointer"
                        height="21"
                        viewBox="0 0 24 25"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        onClick={() => removeItem(item.id)}
                      >
                        <path
                          d="M12 23.5C18.0748 23.5 23 18.5748 23 12.5C23 6.42525 18.0748 1.5 12 1.5C5.92525 1.5 1 6.42525 1 12.5C1 18.5748 5.92525 23.5 12 23.5Z"
                          stroke="#CCCCCC"
                          strokeMiterlimit="10"
                        ></path>
                        <path
                          d="M16 8.5L8 16.5"
                          stroke="#666666"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>
                        <path
                          d="M16 16.5L8 8.5"
                          stroke="#666666"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        ></path>
                      </svg>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-400">
                <td className="px-2 py-2" colSpan="3">
                  <button className="px-6 sm:px-8 cursor-pointer py-3.5 bg-[#f2f2f2] rounded-[43px] text-[#4c4c4c] text-sm font-semibold leading-[16px]">
                    Return to shop
                  </button>
                </td>
                <td className="px-2 py-2" colSpan="2">
                  <button className="px-6 sm:px-8 py-3.5 cursor-pointer bg-[#f2f2f2] rounded-[43px] text-[#4c4c4c] text-sm font-semibold leading-[16px]">
                    Update Cart
                  </button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="w-full sm:w-[424px] bg-white rounded-lg p-4 sm:p-6 mt-6 sm:mt-0">
          <h2 className="text-[#191919] mb-4 text-xl font-medium leading-[30px]">
            Cart Total
          </h2>
          <div className="w-full py-3 justify-between items-center flex">
            <span className="text-[#4c4c4c] text-base font-normal leading-normal">
              Total:
            </span>
            <span className="text-[#191919] text-base font-semibold leading-tight">
              {calculateTotal().toFixed(2)} XAF
            </span>
          </div>
          <div className="w-full py-3 shadow-[0px_1px_0px_0px_rgba(229,229,229,1.00)] justify-between items-center flex">
            <span className="text-[#4c4c4c] text-sm font-normal leading-[21px]">
              Shipping:
            </span>
            <span className="text-[#191919] text-sm font-medium leading-[21px]">
              Free
            </span>
          </div>
          <div className="w-full py-3 shadow-[0px_1px_0px_0px_rgba(229,229,229,1.00)] justify-between items-center flex">
            <span className="text-[#4c4c4c] text-sm font-normal leading-[21px]">
              Subtotal:
            </span>
            <span className="text-[#191919] text-sm font-medium leading-[21px]">
              {calculateTotal().toFixed(2)} XAF
            </span>
          </div>
          <button className="w-full text-white mt-5 px-10 py-4 bg-[#00b206] rounded-[44px] gap-4 text-base font-semibold leading-tight">
            Proceed to checkout
          </button>
        </div>
      </div> 
  </section>
  );
}