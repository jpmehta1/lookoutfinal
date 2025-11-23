/**
 * Lookout Professional Color Palette
 * Cream theme with lilac accents - Change here to update entire app theme
 */

export const Colors = {
  // Primary Background Colors
  background: '#F5F3EE',           // Cream background
  deepNavy: '#0B132B',             // Legacy dark navy
  slateBlue: '#1C2541',            // Legacy slate
  steelBlue: '#3A506B',            // Map container bg
  
  // Accent Colors
  emergencyRed: '#DC2626',         // Strong red for SOS/emergencies only
  lilac: '#C8B3E6',                // Primary accent - lilac for borders/icons
  lilacLight: '#F3EAFF',           // Light lilac for backgrounds
  lilacBorder: '#E2D9F3',          // Lilac for dividers
  actionCyan: '#4CC9F0',           // Legacy cyan (kept for compatibility)
  white: '#FFFFFF',                // Pure white for cards
  
  // Text Colors
  textPrimary: '#2D3748',          // Dark gray for main text
  textSecondary: '#64748B',        // Medium gray for secondary text
  textTertiary: '#7A8A9A',         // Light gray for tertiary text
  
  // Surface Colors
  surfacePrimary: '#FFFFFF',       // White cards
  surfaceSecondary: '#F3EAFF',     // Light lilac surface
  surfaceElevated: '#FFFFFF',      // Elevated white
  
  // Status Colors
  statusActive: '#10B981',         // Green for active status
  statusWarning: '#F59E0B',        // Orange for warnings
  statusDanger: '#DC2626',         // Red for danger
  statusInactive: '#D1D5DB',       // Gray for inactive
  
  // Resource Colors
  policeBlue: '#3B82F6',
  fireRed: '#EF4444',
  hospitalTeal: '#14B8A6',
  
  // Border Colors
  borderPrimary: '#C8B3E6',        // Lilac borders
  borderSecondary: 'rgba(200, 179, 230, 0.3)',  // Transparent lilac
  borderAccent: '#C8B3E6',         // Lilac accent borders
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  button: {
    shadowColor: '#D7263D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  glow: {
    shadowColor: '#4CC9F0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
} as const;

// Typography
export const Typography = {
  fontFamily: {
    regular: 'System', // Will use Inter/Manrope when custom fonts added
    medium: 'System',
    bold: 'System',
  },
  sizes: {
    xs: 14,
    sm: 16,
    base: 18,
    lg: 20,
    xl: 22,
    '2xl': 26,
    '3xl': 30,
    '4xl': 34,
  },
};

