/**
 * AuthContext - UI-only mock authentication
 * Provides mock auth state for UI development
 * Also manages emergency polling and notifications
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  setupNotifications, 
  requestNotificationPermissions,
  startEmergencyPolling,
  stopEmergencyPolling 
} from '../services/emergencyPolling';
import { setCurrentUser } from '../services/auth';

interface MockUser {
  uid: string;
  email: string | null;
  displayName?: string | null;
}

interface AuthContextType {
  user: MockUser | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string, isHelper: boolean) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Generate consistent hash from string (email)
 * Same email always produces same user ID
 */
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<MockUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Setup notifications on mount
    setupNotifications();
    requestNotificationPermissions();
    
    // Simulate loading check
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }, []);

  // Start/stop polling when user authentication state changes
  useEffect(() => {
    if (user) {
      console.log('User logged in, starting emergency polling...');
      startEmergencyPolling();
    } else {
      console.log('User logged out, stopping emergency polling...');
      stopEmergencyPolling();
    }
    
    // Cleanup on unmount
    return () => {
      stopEmergencyPolling();
    };
  }, [user]);

  const signUp = async (
    email: string,
    password: string,
    name: string,
    isHelper: boolean
  ): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Generate consistent user ID from email (hash)
        const userId = Math.abs(hashCode(email)).toString();
        const mockUser: MockUser = {
          uid: userId,
          email,
          displayName: name,
        };
        setUser(mockUser);
        setCurrentUser(mockUser); // Sync with auth service
        console.log('🔐 Mock sign up:', { uid: userId, email, name, isHelper });
        resolve();
      }, 500);
    });
  };

  const signIn = async (email: string, password: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Generate consistent user ID from email (hash)
        const userId = Math.abs(hashCode(email)).toString();
        const mockUser: MockUser = {
          uid: userId,
          email,
          displayName: email.split('@')[0],
        };
        setUser(mockUser);
        setCurrentUser(mockUser); // Sync with auth service
        console.log('🔐 Mock sign in:', { uid: userId, email });
        resolve();
      }, 500);
    });
  };

  const signOut = async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setUser(null);
        setCurrentUser(null); // Sync with auth service
        console.log('Mock sign out');
        resolve();
      }, 100);
    });
  };

  const value: AuthContextType = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
