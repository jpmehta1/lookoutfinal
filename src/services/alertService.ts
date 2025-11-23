/**
 * Alert Service - UI-only mock implementation
 * Creates mock alerts for UI demonstration
 */

export interface AlertData {
  requesterId: string;
  requesterName: string;
  location: {
    lat: number;
    lng: number;
  };
  type: string;
  timestamp: any;
  active: boolean;
  notifiedHelpers: Array<{
    uid: string;
    distance: number;
    pushToken?: string;
  }>;
  shareName?: boolean;
}

/**
 * Create a mock alert (UI-only)
 */
export async function createAlert(
  uid: string,
  name: string,
  lat: number,
  lng: number,
  type: string = 'emergency',
  shareName: boolean = false
): Promise<string> {
  // Mock implementation for UI
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockAlertId = `alert_${Date.now()}`;
      console.log('Mock alert created:', { uid, name, lat, lng, type, shareName });
      resolve(mockAlertId);
    }, 500);
  });
}
