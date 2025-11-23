/**
 * Authentication service
 * Handles token management for API requests
 * 
 * FOR TESTING: Uses mock tokens since we have mock authentication
 * In production, this would use real Firebase tokens
 */

// In-memory storage for mock user (simple for testing)
let currentMockUser: any = null;

/**
 * Generate a mock JWT token for testing
 * In production, this would come from Firebase
 */
function generateMockToken(userId: string): string {
  // Simple mock token format that backend can decode
  // Format: mock_{userId}_{timestamp}
  return `mock_${userId}_${Date.now()}`;
}

/**
 * Get the current user's authentication token
 * FOR TESTING: Returns mock token
 * In production: Would return Firebase ID token
 */
export async function getToken(): Promise<string | null> {
  try {
    if (!currentMockUser) {
      console.warn('No authenticated user found');
      return null;
    }
    
    const token = generateMockToken(currentMockUser.uid);
    return token;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return null;
  }
}

/**
 * Get the current user's ID
 */
export async function getUserId(): Promise<string | null> {
  try {
    return currentMockUser?.uid || null;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return null;
  }
}

/**
 * Store current user (called by AuthContext)
 */
export function setCurrentUser(user: any): void {
  currentMockUser = user;
  if (user) {
    console.log('✅ Mock user set:', user.uid);
  } else {
    console.log('🔒 Mock user cleared');
  }
}
