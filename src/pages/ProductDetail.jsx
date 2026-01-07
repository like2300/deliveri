import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useCart } from '../contexts/CartContext';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [invalidId, setInvalidId] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const { updateCartCount } = useCart();

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setInvalidId(false);

      // Validate UUID format
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
        setInvalidId(true);
        setProduct(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          categories (
            name
          )
        `)
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (error) {
        throw error;
      }

      if (data) {
        setProduct({
          ...data,
          price: parseFloat(data.price),
          category: data.categories?.name || 'Uncategorized'
        });
      } else {
        setProduct(null);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    initializeSession();
    fetchProduct();
  }, [id, fetchProduct]);

  const initializeSession = () => {
    let sid = localStorage.getItem('sessionId');
    if (!sid) {
      sid = crypto.randomUUID();
      localStorage.setItem('sessionId', sid);
    }
    setSessionId(sid);
  };

  const addToCart = async () => {
    if (!product || !sessionId) return;

    try {
      // Check if item already exists in cart
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('session_id', sessionId)
        .eq('product_id', product.id)
        .maybeSingle();

      if (existing) {
        // Update quantity
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + 1, updated_at: new Date() })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new item
        const { error } = await supabase
          .from('cart_items')
          .insert({
            session_id: sessionId,
            product_id: product.id,
            quantity: 1
          });

        if (error) throw error;
      }

      alert('Product added to cart!');
      updateCartCount();
    } catch (err) {
      console.error('Error adding to cart:', err);
      alert('Failed to add product to cart');
    }
  };

  if (loading) {
    return (
      <div className="p-5 max-w-4xl mx-auto text-center">
        <div className="text-lg">Loading product...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 text-center">
        <h1 className="text-2xl font-bold">Error</h1>
        <p>{error}</p>
      </div>
    );
  }

  if (invalidId) {
    return (
      <div className="p-5 text-center">
        <h1 className="text-2xl font-bold">Invalid Product ID</h1>
        <p>The product ID provided is not valid.</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-5 text-center">
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <p>The product you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="p-5 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-1/2">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-auto rounded-lg shadow-lg"
          />
        </div>
        <div className="md:w-1/2">
          <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>
          <p className="text-gray-600 mt-2">{product.category}</p>
          <p className="text-2xl font-bold text-green-600 mt-4">{product.price.toFixed(2)} XAF</p>
          <p className="mt-6 text-gray-700">{product.description}</p>
          {product.tag && (
            <span className="inline-block bg-black text-white text-xs px-2 py-1 rounded mt-4">
              {product.tag}
            </span>
          )}
          <div className="mt-8 flex gap-4">
            <button
              className="bg-black hover:bg-gray-800 text-white px-6 py-3 rounded-full font-semibold"
              onClick={addToCart}
            >
              Add to Cart
            </button>
            <button className="border border-black text-black hover:bg-gray-50 px-6 py-3 rounded-full font-semibold">
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}