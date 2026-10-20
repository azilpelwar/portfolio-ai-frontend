import { type ReactNode } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { clearTokenCache } from '@/lib/api/auth';
import { AuthContext, type AppUser, type AuthContextValue } from '@/contexts/authContext';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  const logout = async () => {
    // Clear token cache on logout
    clearTokenCache();
    await signOut();
  };

  // Transform Clerk user to match your app's user format
  const transformedUser: AppUser | null = user
    ? {
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress,
        name: user.fullName || user.firstName || 'User',
        firstName: user.firstName,
        lastName: user.lastName,
        picture: user.imageUrl,
      }
    : null;

  const value: AuthContextValue = {
    user: transformedUser,
    loading: !isLoaded,
    logout,
    // Clerk may return boolean | undefined; coerce so !value semantics stay boolean-safe
    isAuthenticated: isSignedIn === true,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
