# Map Integration Setup Guide

## Overview
The LocalShield app now includes a full-screen interactive map using `react-native-maps` with Google Maps provider.

## Features Implemented

1. **Full-screen Map View** (`src/screens/MapScreen.tsx`)
   - Shows user's current location
   - Displays all emergency resources (police, hospitals, clinics, fire stations)
   - Custom colored markers for each resource type
   - Floating recenter button

2. **Emergency Location Data** (`src/data/madison_emergency_locations.json`)
   - All Madison, Wisconsin emergency locations loaded from JSON
   - Filtered by type (police, hospital, clinic, fire_station)

3. **Map Utilities** (`src/utils/mapUtils.ts`)
   - Functions to load and filter emergency locations
   - Helper to get marker colors by type

4. **Custom Markers** (`src/components/MapMarker.tsx`)
   - Reusable marker component with type-based coloring

## Required Setup

### 1. Google Maps API Keys

You need to add your Google Maps API keys to `app.json`:

**For iOS:**
```json
"ios": {
  "config": {
    "googleMapsApiKey": "YOUR_IOS_GOOGLE_MAPS_API_KEY_HERE"
  }
}
```

**For Android:**
```json
"android": {
  "config": {
    "googleMaps": {
      "apiKey": "YOUR_ANDROID_GOOGLE_MAPS_API_KEY_HERE"
    }
  }
}
```

### 2. Get Google Maps API Keys

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Maps SDK for Android" and "Maps SDK for iOS"
4. Create API keys for both platforms
5. Add the keys to `app.json` as shown above

### 3. Install Dependencies

The following are already installed:
- `react-native-maps` (v1.20.1)
- `expo-location` (for user location)

### 4. Rebuild the App

After adding API keys, you need to rebuild:

```bash
# For iOS
npx expo prebuild
npx expo run:ios

# For Android
npx expo prebuild
npx expo run:android
```

## Usage

1. **Access the Map**: Tap the "Map" tab in bottom navigation
2. **View Your Location**: The map will request location permission and show your current location
3. **View Emergency Resources**: All emergency locations are displayed with colored markers:
   - **Blue**: Police stations
   - **Green**: Hospitals
   - **Teal**: Clinics
   - **Red**: Fire stations
4. **Recenter**: Tap the floating button (bottom right) to recenter on your location

## File Structure

```
src/
├── screens/
│   └── MapScreen.tsx          # Main map screen component
├── components/
│   └── MapMarker.tsx          # Custom marker component
├── utils/
│   └── mapUtils.ts            # Location loading utilities
└── data/
    └── madison_emergency_locations.json  # Emergency location data
```

## Marker Colors

- Police: `#3B82F6` (Blue)
- Hospital: `#10B981` (Green)
- Clinic: `#14B8A6` (Teal)
- Fire Station: `#EF4444` (Red)

## Notes

- The map uses Google Maps provider on both iOS and Android
- Location permissions are requested when the map loads
- All emergency locations are loaded from the JSON file
- Unknown location types are filtered out
- The map defaults to Madison, Wisconsin region if location is unavailable

