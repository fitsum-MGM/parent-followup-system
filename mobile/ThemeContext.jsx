import React, { createContext, useContext, useState, useEffect } from 'react';
import SecureStore from './storage';

const ThemeContext = createContext();

// A generic dark/light palette mapping
export const themeTokens = {
    dark: {
        background: '#0f172a',    // slate-950
        surface: '#1e293b',       // slate-800
        surfaceHighlight: '#334155', // slate-700
        text: '#f8fafc',          // slate-50
        textMuted: '#94a3b8',     // slate-400
        border: '#334155',        // slate-700
        primary: '#6366f1',       // indigo-500
        primaryBg: 'rgba(99, 102, 241, 0.1)',
        danger: '#ef4444',        // red-500
        dangerBg: 'rgba(239, 68, 68, 0.1)',
        success: '#10b981',       // emerald-500
        successBg: 'rgba(16, 185, 129, 0.1)',
        warning: '#f59e0b',       // amber-500
        warningBg: 'rgba(245, 158, 11, 0.1)',
        card: '#1e293b',          // slate-800
    },
    light: {
        background: '#f8fafc',    // slate-50
        surface: '#ffffff',       // white
        surfaceHighlight: '#f1f5f9', // slate-100
        text: '#0f172a',          // slate-950
        textMuted: '#64748b',     // slate-500
        border: '#e2e8f0',        // slate-200
        primary: '#4f46e5',       // indigo-600
        primaryBg: 'rgba(79, 70, 229, 0.1)',
        danger: '#dc2626',        // red-600
        dangerBg: 'rgba(220, 38, 38, 0.1)',
        success: '#059669',       // emerald-600
        successBg: 'rgba(5, 150, 105, 0.1)',
        warning: '#d97706',       // amber-600
        warningBg: 'rgba(217, 119, 6, 0.1)',
        card: '#ffffff',          // white
    }
};

export const ThemeProvider = ({ children }) => {
    const [themeName, setThemeName] = useState('dark');
    const [isThemeLoaded, setIsThemeLoaded] = useState(false);

    useEffect(() => {
        const loadTheme = async () => {
            try {
                const storedTheme = await SecureStore.getItemAsync('theme');
                if (storedTheme) {
                    setThemeName(storedTheme);
                }
            } catch (e) {
                console.error("Failed to load theme prefix", e);
            } finally {
                setIsThemeLoaded(true);
            }
        };
        loadTheme();
    }, []);

    const toggleTheme = async () => {
        const next = themeName === 'dark' ? 'light' : 'dark';
        setThemeName(next);
        try {
            await SecureStore.setItemAsync('theme', next);
        } catch (e) {
            console.error("Failed to save theme prefix", e);
        }
    };

    const colors = themeTokens[themeName];

    if (!isThemeLoaded) return null;

    return (
        <ThemeContext.Provider value={{ theme: themeName, toggleTheme, colors }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
