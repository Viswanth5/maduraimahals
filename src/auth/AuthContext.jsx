import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import supabase from '../lib/supabase';
import {
  signIn as apiSignIn,
  signUpCustomer as apiSignUpCustomer,
  signUpOwner as apiSignUpOwner,
  signOut as apiSignOut,
  resetPassword as apiResetPassword,
  updatePassword as apiUpdatePassword,
  fetchUserProfile,
  fetchOwnerDetails,
} from './authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [ownerProfile, setOwnerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Helper to load user profile & owner details from DB
  const loadUserData = useCallback(async (authUser) => {
    if (!authUser) {
      setProfile(null);
      setOwnerProfile(null);
      return;
    }

    try {
      const userProf = await fetchUserProfile(authUser.id);
      if (userProf) {
        setProfile(userProf);
        if (userProf.role === 'mahal_owner') {
          const ownerData = await fetchOwnerDetails(authUser.id);
          setOwnerProfile(ownerData);
        } else {
          setOwnerProfile(null);
        }
      } else {
        // Build fallback profile from user metadata
        const fallbackProf = {
          id: authUser.id,
          full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.owner_name || authUser.email?.split('@')[0] || 'User',
          email: authUser.email,
          phone: authUser.user_metadata?.phone || '',
          role: authUser.user_metadata?.role || 'customer',
          language: authUser.user_metadata?.language || 'en',
        };
        setProfile(fallbackProf);
      }
    } catch (err) {
      console.warn('[AuthContext] Error loading user database profile:', err);
    }
  }, []);

  // Initialize session & register listener
  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        if (mounted) {
          setSession(initialSession);
          setUser(initialSession?.user || null);
          if (initialSession?.user) {
            await loadUserData(initialSession.user);
          }
        }
      } catch (err) {
        console.error('[AuthContext] Error initializing session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;
      
      setSession(newSession);
      setUser(newSession?.user || null);

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (newSession?.user) {
          await loadUserData(newSession.user);
        }
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        setOwnerProfile(null);
      } else if (event === 'PASSWORD_RECOVERY') {
        // Direct to reset password page if not already there
        if (!window.location.pathname.startsWith('/reset-password')) {
          window.history.pushState({}, '', '/reset-password');
          window.dispatchEvent(new Event('popstate'));
        }
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [loadUserData]);

  // Sign In
  const signIn = useCallback(async ({ email, password }) => {
    setAuthError(null);
    const data = await apiSignIn({ email, password });
    if (data?.user) {
      setUser(data.user);
      setSession(data.session);
      await loadUserData(data.user);
    }
    return data;
  }, [loadUserData]);

  // Customer Sign Up
  const signUpCustomer = useCallback(async (params) => {
    setAuthError(null);
    const data = await apiSignUpCustomer(params);
    if (data?.user && data?.session) {
      setUser(data.user);
      setSession(data.session);
      await loadUserData(data.user);
    }
    return data;
  }, [loadUserData]);

  // Owner Sign Up
  const signUpOwner = useCallback(async (params) => {
    setAuthError(null);
    const data = await apiSignUpOwner(params);
    if (data?.user && data?.session) {
      setUser(data.user);
      setSession(data.session);
      await loadUserData(data.user);
    }
    return data;
  }, [loadUserData]);

  // Sign Out
  const signOut = useCallback(async () => {
    await apiSignOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setOwnerProfile(null);
  }, []);

  // Password Reset Request
  const resetPassword = useCallback(async (email) => {
    return await apiResetPassword(email);
  }, []);

  // Password Update
  const updatePassword = useCallback(async (newPassword) => {
    return await apiUpdatePassword(newPassword);
  }, []);

  // Force Refresh Profile
  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadUserData(user);
    }
  }, [user, loadUserData]);

  const role = profile?.role || user?.user_metadata?.role || (user ? 'customer' : 'guest');
  const isAuthenticated = !!user && !!session;
  const isOwner = role === 'mahal_owner';
  const isCustomer = role === 'customer';
  const isAdmin = role === 'admin';

  const value = {
    user,
    session,
    profile,
    ownerProfile,
    role,
    isAuthenticated,
    isOwner,
    isCustomer,
    isAdmin,
    loading,
    authError,
    signIn,
    signUpCustomer,
    signUpOwner,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
