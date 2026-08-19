import { Platform } from 'react-native';
import { initialWindowMetrics } from 'react-native-safe-area-context';

/**
 * Utility functions to handle Android 15+ (SDK 35+) safe area and navigation bar issues
 * Android 15 introduced edge-to-edge rendering by default, which can cause UI elements
 * like BottomTab to be hidden behind the system navigation bar.
 */

// Check if device is running Android 15+ (SDK 35+)
export const isAndroid15OrGreater = Platform.OS === 'android' && Platform.Version >= 35;

/**
 * Get bottom insets for Android 15+ to prevent BottomTab from being hidden
 * @returns Object with insets configuration or empty object for older Android versions
 */
export function getAndroid15BottomInsets() {
    if (!isAndroid15OrGreater) {
        return {};
    }

    return {
        insets: {
            bottom: initialWindowMetrics?.insets?.bottom ?? 0,
        },
    };
}

/**
 * Get Android 15+ specific bottom tabs configuration
 * @returns Object with bottom tabs configuration for Android 15+ or empty object for older versions
 */
export function getAndroid15BottomTabsConfig() {
    if (!isAndroid15OrGreater) {
        return {};
    }

    return {
        drawBehind: false, // Don't draw behind on Android 15+ to prevent hiding
    };
}

/**
 * Get layout configuration with Android 15+ insets handling
 * @param baseLayout - Base layout configuration
 * @returns Layout configuration with Android 15+ insets if applicable
 */
export function getLayoutWithAndroid15Insets(baseLayout: any = {}) {
    return {
        ...baseLayout,
        ...getAndroid15BottomInsets(),
    };
}

/**
 * Get bottom tabs configuration with Android 15+ handling
 * @param baseBottomTabs - Base bottom tabs configuration
 * @returns Bottom tabs configuration with Android 15+ handling if applicable
 */
export function getBottomTabsWithAndroid15Config(baseBottomTabs: any = {}) {
    return {
        ...baseBottomTabs,
        ...getAndroid15BottomTabsConfig(),
    };
}
