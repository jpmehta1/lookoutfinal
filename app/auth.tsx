import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import AuthScreen from '@/src/screens/AuthScreen';

export default function AuthRoute() {
  const { user, loading } = useAuth();

  // Show loading while checking auth
  if (loading) {
    return null;
  }

  // Redirect to home if already logged in
  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  // Show auth screen if not logged in
  return <AuthScreen />;
}

