import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet, Platform } from 'react-native';
import { useLanguage } from '../i18n';
import { useTheme } from '../ThemeContext';

export default function FloatingControls() {
    const { language, toggleLanguage, t } = useLanguage();
    const { theme, toggleTheme, colors } = useTheme();
    const [expanded, setExpanded] = useState(false);
    const [animScale] = useState(new Animated.Value(0));

    const toggleControls = () => {
        const toVal = expanded ? 0 : 1;
        Animated.spring(animScale, {
            toValue: toVal,
            friction: 6,
            tension: 50,
            useNativeDriver: true,
        }).start();
        setExpanded(!expanded);
    };

    return (
        <View style={[styles.container, { pointerEvents: 'box-none' }]}>
            {/* Menu panel opens UPWARD from FAB */}
            <Animated.View style={[
                styles.menuPanel,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    transform: [
                        { scale: animScale },
                        { translateY: animScale.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
                    ],
                    opacity: animScale,
                }
            ]}>
                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => { toggleTheme(); setExpanded(false); }}
                >
                    <Text style={{ fontSize: 20 }}>{theme === 'dark' ? '☀️' : '🌙'}</Text>
                    <Text style={[styles.menuText, { color: colors.text }]}>
                        {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                    </Text>
                </TouchableOpacity>

                <View style={{ height: 1, backgroundColor: colors.border }} />

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => { toggleLanguage(); setExpanded(false); }}
                >
                    <Text style={{ fontSize: 20 }}>{language === 'en' ? '🇪🇹' : '🇬🇧'}</Text>
                    <Text style={[styles.menuText, { color: colors.text }]}>
                        {t('switch_lang') || 'Switch Language'}
                    </Text>
                </TouchableOpacity>
            </Animated.View>

            {/* FAB Button — positioned at bottom-right, away from headers */}
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={toggleControls}
                style={[
                    styles.fab,
                    {
                        backgroundColor: expanded
                            ? (theme === 'dark' ? colors.primary : '#3B82F6')
                            : (theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)'),
                        borderColor: theme === 'dark'
                            ? 'rgba(255,255,255,0.2)'
                            : 'rgba(0,0,0,0.1)',
                    }
                ]}
            >
                <Text style={{ fontSize: 22, color: expanded || theme === 'dark' ? '#fff' : '#333' }}>
                    {expanded ? '✕' : '⚙️'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 32,
        right: 20,
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
        zIndex: 99999,
        elevation: 20,
    },
    menuPanel: {
        borderRadius: 18,
        width: 190,
        overflow: 'hidden',
        borderWidth: 1,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOpacity: 0.4,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: -4 },
        elevation: 16,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 12,
    },
    menuText: {
        fontWeight: '700',
        fontSize: 14,
    },
    fab: {
        width: 52,
        height: 52,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 8,
    },
});
