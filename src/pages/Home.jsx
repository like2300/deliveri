import React, { useState, useEffect, useCallback } from 'react';
import Slider from "../components/Slider";
import Category from '../components/Category';
import CardProd from '../components/CardProd';
import { supabase } from '../../lib/supabase';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('products')
        .select(`
          *,
          categories (
            name
          )
        `)
        .eq('is_active', true)
        .limit(20);

      if (selectedCategory) {
        query = query.eq('category_id', selectedCategory);
      }

      const { data, error } = await query;

      if (error) throw error;

      const formattedProducts = data.map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: parseFloat(product.price),
        image: product.image_url,
        tag: product.tag
      }));

      setProducts(formattedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, fetchProducts]);

  useEffect(() => {
    // Subscribe to real-time updates
    const channel = supabase
      .channel('products_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProducts]);

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  if (loading) {
    return (
      <div className="p-5 text-center">
        <div className="text-lg">Loading products...</div>
      </div>
    );
  }

  return (
    <div>
      <Slider />

      <h2 className="p-5 text-2xl">Category</h2>
      <Category onCategorySelect={handleCategorySelect} selectedCategory={selectedCategory} />
      <div className="flex gap-4 pl-5">
        {/* Ici on garde flex pour les catégories si vous voulez, ou passez aussi en grid */}
      </div>

      <h2 className="p-5 text-2xl">Product</h2>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5">
        {products.map((product) => (
          <CardProd key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}