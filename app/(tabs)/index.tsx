import { Redirect } from 'expo-router';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { useAuth } from '@/src/context/AuthContext';
import HomeScreen from '@/src/screens/HomeScreen';
import { Colors } from '@/constants/colors';

export default function Index() {
  const { user, loading } = useAuth();

  // Show loading screen while checking auth
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.actionCyan} />
      </View>
    );
  }

  // Redirect to auth if not logged in
  if (!user) {
    return <Redirect href="/auth" />;
  }

  // Show home screen if authenticated
  return <HomeScreen />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
