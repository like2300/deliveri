import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
        if (session?.user) {
          await fetchProfile(session.user);
        }
      } catch (error) {
        console.error('Error getting initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Update loading state when auth state changes
        setLoading(true);
        try {
          setUser(session?.user ?? null);
          if (session?.user) {
            await fetchProfile(session.user);
          } else {
            setProfile(null);
          }
        } catch (error) {
          console.error('Error in auth state change:', error);
        } finally {
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (user) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') { // Profile not found, create it
          const { error: insertError } = await supabase
            .from('profiles')
            .insert([{
              id: user.id,
              email: user.email,
            }]);

          if (insertError) {
            console.error('Error creating profile:', insertError);
            setProfile(null);
          } else {
            setProfile({ id: user.id, email: user.email });
          }
        } else {
          console.error('Error fetching profile:', error);
          setProfile(null);
        }
      } else {
        setProfile(data);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setProfile(null);
    }
  };



  const verifyOtp = async (identifier, token, type = 'email') => {
    console.log(`[DEBUG] OTP verification attempted at ${new Date().toISOString()} for ${type}: ${identifier}, token length: ${token.length}`);

    // For non-email types, proceed as before
    if (type !== 'email') {
      return supabase.auth.verifyOtp({ phone: identifier, token, type: 'sms' });
    }

    // For email, first try to verify as a login OTP
    const { data, error } = await supabase.auth.verifyOtp({
      email: identifier,
      token,
      type: 'email', // For existing users
    });

    // If there's an error, it might be a new user, so try as a signup OTP
    if (error) {
      console.warn("Could not verify OTP with type 'email'. Retrying with 'signup'.");
      return supabase.auth.verifyOtp({
        email: identifier,
        token,
        type: 'signup', // For new users
      });
    }

    return { data, error };
  };

  const resetPassword = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email);
    return { data, error };
  };

  // Main auth method using email OTP - sends code for manual entry
  const signIn = async (email) => {
    console.log(`[DEBUG] OTP generation requested at ${new Date().toISOString()} for email: ${email}`);
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        // Don't include emailRedirectTo to send a code instead of magic link
      },
    });
    if (error) {
      console.error(`[DEBUG] OTP generation failed at ${new Date().toISOString()}:`, error);
    } else {
      console.log(`[DEBUG] OTP generation successful at ${new Date().toISOString()}`);
    }
    return { data, error };
  };

  // Sign in with phone OTP
  const signInWithPhone = async (phone) => {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const refreshSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession();
      if (error) {
        console.error('Error refreshing session:', error);
        return { session: null, error };
      }
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user);
      }
      return { session, error: null };
    } catch (error) {
      console.error('Error in refreshSession:', error);
      return { session: null, error };
    }
  };

  const hasCompleteProfile = profile && profile.first_name && profile.last_name && profile.phone_number;

  const value = {
    user,
    profile,
    loading,
    signIn,
    signInWithPhone,
    signOut,
    verifyOtp,
    resetPassword,
    refreshSession,
    isAuthenticated: !!user,
    hasProfile: !!profile,
    hasCompleteProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};