import { createContext, useContext } from 'react';

export interface AppUser {
  id: string;
  email?: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  picture?: string;
}

export interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
