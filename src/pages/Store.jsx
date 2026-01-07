import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import CardProd from '../components/CardProd';
import AuthModal from '../components/AuthModal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export default function Store() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const { isAuthenticated } = useAuth();

  const fetchStoreAndProducts = useCallback(async () => {
    try {
      setLoading(true);

      // Fetch store details
      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select(`
          *,
          store_categories (
            name
          )
        `)
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (storeError) throw storeError;

      setStore(storeData);

      // Fetch products for this store
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (productsError) throw productsError;

      const mappedProducts = (productsData || []).map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: parseFloat(product.price),
        image: product.image_url,
        tag: product.tag
      }));

      setProducts(mappedProducts);
    } catch (err) {
      console.error('Error fetching store and products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchAllProducts = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }
      const mappedProducts = (data || []).map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        price: parseFloat(product.price),
        image: product.image_url,
        tag: product.tag
      }));
      setProducts(mappedProducts);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
   // If viewing a specific store (protected), check authentication
   if (id && !isAuthenticated) {
     setShowAuthModal(true);
     setLoading(false);
     return;
   }

   const fetchData = async () => {
     if (id) {
       await fetchStoreAndProducts();
     } else {
       await fetchAllProducts();
     }
   };

   fetchData();
 }, [id, isAuthenticated, fetchStoreAndProducts, fetchAllProducts]);

  if (loading) {
    return (
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-12">{id ? 'Store Details' : 'Our Store'}</h1>
          <div className="text-lg">Loading...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-12">{id ? 'Store Details' : 'Our Store'}</h1>
          <div className="text-lg text-red-600">Error: {error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {id && store ? (
          <>
            {/* Store Header */}
            <div className="mb-12 text-center">
              <div className="relative mb-6">
                <img
                  src={store.banner_url || store.logo_url || "https://placehold.co/1200x400?text=Store+Banner"}
                  alt={store.name || 'Store Banner'}
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-black bg-opacity-40 rounded-lg flex items-center justify-center">
                  <div className="text-center text-white">
                    <h1 className="text-4xl font-bold mb-2">{store.name || 'Store Name'}</h1>
                    <p className="text-lg">{store.description || 'Store Description'}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-4xl mx-auto">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Store Information</h3>
                  <p><strong>Category:</strong> {store.store_categories?.name || 'N/A'}</p>
                  <p><strong>Address:</strong> {store.address}, {store.city}, {store.country}</p>
                  <p><strong>Phone:</strong> {store.phone_number || 'N/A'}</p>
                  <p><strong>Email:</strong> {store.email || 'N/A'}</p>
                  {store.website_url && (
                    <p><strong>Website:</strong> <a href={store.website_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{store.website_url}</a></p>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Store Products</h3>
                  <p>This store offers {products.length} product{products.length !== 1 ? 's' : ''}.</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <h1 className="text-3xl font-bold text-center mb-12">Our Store</h1>
        )}

        <h2 className="text-2xl font-bold mb-8">{id ? 'Products from this Store' : 'All Products'}</h2>
        {products.length === 0 ? (
          <div className="text-center text-lg">No products available</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {products.map((product) => (
              <CardProd key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </section>
  );
}