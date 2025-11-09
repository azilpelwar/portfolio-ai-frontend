import React, { createContext, useContext } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { clearTokenCache } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  const logout = async () => {
    // Clear token cache on logout
    clearTokenCache();
    await signOut();
  };

  // Transform Clerk user to match your app's user format
  const transformedUser = user ? {
    id: user.id,
    email: user.primaryEmailAddress?.emailAddress,
    name: user.fullName || user.firstName || 'User',
    firstName: user.firstName,
    lastName: user.lastName,
    picture: user.imageUrl,
  } : null;

  const value = {
    user: transformedUser,
    loading: !isLoaded,
    logout,
    isAuthenticated: isSignedIn,
    // For backward compatibility with components that might use token
    token: null, // Clerk handles tokens internally
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
