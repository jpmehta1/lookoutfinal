/**
 * Notifications Service - UI-only implementation
 * Mock notification service for UI demonstration
 */

/**
 * Register push token (UI-only mock)
 */
export async function registerPushToken(uid: string): Promise<string | null> {
  console.log('Mock registerPushToken for user:', uid);
  return Promise.resolve(`mock_token_${uid}`);
}

/**
 * Send test notification (UI-only mock)
 */
export async function sendTestNotification(
  expoToken: string,
  title: string,
  body: string
): Promise<void> {
  console.log('Mock sendTestNotification:', { expoToken, title, body });
  return Promise.resolve();
}
