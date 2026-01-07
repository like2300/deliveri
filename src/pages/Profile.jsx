import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from '../components/AuthModal';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [userStore, setUserStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isCompletingProfile, setIsCompletingProfile] = useState(false);
  const [completionData, setCompletionData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    country: 'CG'
  });

  const { isAuthenticated, hasCompleteProfile, user, refreshSession, signOut } = useAuth();
  const navigate = useNavigate();

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        console.warn('Profile not found:', error);
        setProfile(null);
      } else {
        setProfile(data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setProfile(null);
    }
  }, [user]);

  const fetchUserStore = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('owner_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 means no rows returned
        console.error('Error fetching user store:', error);
      } else if (data) {
        setUserStore(data);
      }
    } catch (err) {
      console.error('Error in fetchUserStore:', err);
    }
  }, [user]);

  const fetchOrders = useCallback(async () => {
    try {
      // For demo purposes, fetching all orders. In a real app, filter by authenticated user
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            product_name,
            quantity,
            product_price,
            subtotal
          )
        `)
        .eq('user_id', user.id) // Only fetch orders for the current user
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const loadProfileData = async () => {
      if (!isAuthenticated) {
        setShowAuthModal(true);
        setLoading(false);
        return;
      }

      if (!hasCompleteProfile) {
        setIsCompletingProfile(true);
        setLoading(false);
        return;
      }

      try {
        // Refresh session to ensure we have the latest user data
        await refreshSession();

        await fetchProfile();
        await fetchOrders();
        await fetchUserStore();
      } catch (err) {
        console.error('Error loading profile data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [isAuthenticated, hasCompleteProfile, fetchOrders, fetchProfile, fetchUserStore, refreshSession]);

  const handleCompleteProfile = async (e) => {
    e.preventDefault();
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: completionData.firstName,
          last_name: completionData.lastName,
          phone_number: completionData.phone,
          address: completionData.address,
          city: completionData.city,
          country: completionData.country,
        })
        .eq('id', user.id);

      if (error) throw error;

      // Refresh the profile
      await fetchProfile();
      setIsCompletingProfile(false);
    } catch (err) {
      console.error('Error completing profile:', err);
      setError(err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  if (isCompletingProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Complétez votre profil
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Veuillez compléter votre profil pour continuer
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            <form className="space-y-6" onSubmit={handleCompleteProfile}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                    Prénom
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    value={completionData.firstName}
                    onChange={(e) => setCompletionData({...completionData, firstName: e.target.value})}
                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                    Nom
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    value={completionData.lastName}
                    onChange={(e) => setCompletionData({...completionData, lastName: e.target.value})}
                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Téléphone
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={completionData.phone}
                  onChange={(e) => setCompletionData({...completionData, phone: e.target.value})}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
                />
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  Adresse
                </label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={completionData.address}
                  onChange={(e) => setCompletionData({...completionData, address: e.target.value})}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
                />
              </div>

              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                  Ville
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={completionData.city}
                  onChange={(e) => setCompletionData({...completionData, city: e.target.value})}
                  className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
                />
              </div>

              {error && (
                <div className="text-red-600 text-sm text-center">
                  {error}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1badc4] hover:bg-[#1799a8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1badc4]"
                >
                  Compléter le profil
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            <img
              src='https://readymadeui.com/team-1.webp'
              className="w-20 h-20 rounded-full border-4 border-white shadow-lg"
              alt="Profile"
            />
            <div className="text-center md:text-left flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {profile ? `${profile.first_name} ${profile.last_name}` : 'User Profile'}
              </h1>
              <p className="text-gray-600 mt-1">{profile?.email || 'user@example.com'}</p>
              <div className="mt-4 flex flex-col sm:flex-row gap-2">
                {!hasCompleteProfile && (
                  <button
                    onClick={() => setIsCompletingProfile(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                  >
                    Compléter le profil
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Se déconnecter
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-50 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Phone</p>
                <p className="text-gray-900">{profile?.phone_number || '+244 941 540 352'}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-12 h-12 bg-green-50 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-gray-900">{profile?.email || 'manueljosedala@hotmail.com'}</p>
              </div>
            </div>

            {profile?.address && (
              <div className="flex items-center space-x-4 md:col-span-2">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-50 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Address</p>
                  <p className="text-gray-900">
                    {profile.address}, {profile.city}, {profile.country}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Store Section - Only show if user has a store */}
        {userStore && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Store</h2>
            <div className="flex items-center space-x-4 mb-4">
              {userStore.logo_url && (
                <img
                  src={userStore.logo_url}
                  alt={userStore.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
              )}
              <div>
                <h3 className="text-xl font-semibold text-gray-900">{userStore.name}</h3>
                <p className="text-gray-600">{userStore.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userStore.address && (
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="text-gray-900">{userStore.address}, {userStore.city}, {userStore.country}</p>
                </div>
              )}
              {userStore.phone_number && (
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-gray-900">{userStore.phone_number}</p>
                </div>
              )}
              {userStore.email && (
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-gray-900">{userStore.email}</p>
                </div>
              )}
              {userStore.website_url && (
                <div>
                  <p className="text-sm text-gray-500">Website</p>
                  <p className="text-gray-900">{userStore.website_url}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h2>

          {loading && <div className="text-center text-lg text-gray-600">Loading orders...</div>}

          {error && <div className="text-center text-lg text-red-600">Error loading orders: {error}</div>}

          {!loading && !error && orders.length === 0 && (
            <div className="text-center text-lg text-gray-600 py-8">No orders found</div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">
              {orders.map((order) => (
                <div key={order.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                    <div className="mb-4 md:mb-0">
                      <h3 className="text-lg font-semibold text-gray-900">Order #{order.id.slice(-8)}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(order.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full mt-2 ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-xl font-bold text-gray-900">{order.total_amount} XAF</p>
                      <p className="text-sm text-gray-600 capitalize">{order.payment_status}</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Items:</h4>
                    <div className="space-y-2">
                      {order.order_items?.map((item, index) => (
                        <div key={index} className="flex justify-between items-center py-2">
                          <span className="text-gray-700">{item.product_name}</span>
                          <div className="text-right">
                            <span className="text-sm text-gray-600 mr-4">x{item.quantity}</span>
                            <span className="font-medium text-gray-900">{item.subtotal} XAF</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.delivery_address && (
                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Delivery Address:</h4>
                      <p className="text-sm text-gray-600">{order.delivery_address}</p>
                      {order.delivery_city && (
                        <p className="text-sm text-gray-600">
                          {order.delivery_city}, {order.delivery_country}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
}