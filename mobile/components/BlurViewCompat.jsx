import React from 'react';
import { Platform, View } from 'react-native';

/**
 * Cross-platform BlurView replacement.
 * On native (iOS/Android), uses expo-blur's BlurView for real blur.
 * On web, falls back to a semi-transparent View to avoid the
 * "Unexpected text node" crash caused by BlurView on React Native Web.
 */
let NativeBlurView = null;
if (Platform.OS !== 'web') {
    try {
        const expoBlur = require('expo-blur');
        NativeBlurView = expoBlur.BlurView;
    } catch (_) {}
}

export default function BlurViewCompat({ intensity = 20, tint = 'dark', style, children, ...props }) {
    if (NativeBlurView) {
        return (
            <NativeBlurView intensity={intensity} tint={tint} style={style} {...props}>
                {children}
            </NativeBlurView>
        );
    }

    // Web fallback: semi-transparent overlay
    const bgColor = tint === 'dark'
        ? 'rgba(15, 23, 42, 0.75)'
        : tint === 'light'
            ? 'rgba(255, 255, 255, 0.75)'
            : 'rgba(30, 30, 30, 0.6)';

    return (
        <View style={[{ backgroundColor: bgColor }, style]} {...props}>
            {children}
        </View>
    );
}
