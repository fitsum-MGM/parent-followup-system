import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, TextInput,
    ActivityIndicator, ScrollView, Dimensions, KeyboardAvoidingView,
    Platform, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import api from '../api';
import SecureStore from '../storage';
import { useLanguage } from '../i18n';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

const ROUTE_MAP = {
    ADMIN: 'AdminDashboard',
    PRINCIPAL: 'PrincipalDashboard',
    DEPARTMENT_HEAD: 'DeptHeadDashboard',
    TEACHER: 'TeacherDashboard',
    LIBRARIAN: 'LibrarianDashboard',
    REGISTRAR: 'RegistrarDashboard',
    PARENT: 'ParentDashboard',
    STUDENT: 'StudentDashboard',
};

export default function LoginScreen({ navigation }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    const shakeAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const usernameRef = useRef(null);
    const passwordRef = useRef(null);

    const { t } = useLanguage();
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1, duration: 800, useNativeDriver: true
        }).start();
    }, []);

    // Auto-redirect if already logged in
    useEffect(() => {
        const checkLogin = async () => {
            const token = await SecureStore.getItemAsync('access_token');
            if (token) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    const route = ROUTE_MAP[payload.role];
                    if (route) navigation.replace(route);
                } catch { /* invalid token */ }
            }
        };
        checkLogin();
    }, []);

    const shakeError = () => {
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
    };

    const handleLogin = async () => {
        if (!username || !password) {
            setError('Please fill all fields');
            shakeError();
            return;
        }
        setError('');
        setLoading(true);
        try {
            const res = await api.post('/users/login/', { username, password });
            await SecureStore.setItemAsync('access_token', res.data.access);
            await SecureStore.setItemAsync('refresh_token', res.data.refresh);
            const payload = JSON.parse(atob(res.data.access.split('.')[1]));
            const role = payload.role || 'ADMIN';
            navigation.replace(ROUTE_MAP[role] || 'AdminDashboard');
        } catch {
            setError('Invalid credentials. Try again.');
            shakeError();
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={s.container}>
            <ExpoStatusBar style="light" />
            <LinearGradient
                colors={['#0F172A', '#1E1B4B', '#0F172A']}
                style={StyleSheet.absoluteFillObject}
            />
            {/* Ambient orbs */}
            <View style={[s.orb, { top: -height * 0.08, left: -width * 0.25, backgroundColor: '#8B5CF6' }]} />
            <View style={[s.orb, { bottom: height * 0.05, right: -width * 0.25, backgroundColor: '#4F46E5' }]} />

            <SafeAreaView style={{ flex: 1 }}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
                >
                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={s.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        bounces={false}
                    >
                        <Animated.View style={{ opacity: fadeAnim }}>

                            {/* School Branding */}
                            <View style={s.brandingWrapper}>
                                <LinearGradient colors={['#4F46E5', '#8B5CF6']} style={s.logoCircle}>
                                    <Text style={{ fontSize: 38 }}>🏫</Text>
                                </LinearGradient>
                                <Text style={s.schoolName}>{t('school_name')}</Text>
                                <Text style={s.established}>Est. 1965 • Bahir Dar, Ethiopia</Text>
                                <Text style={s.motto}>{t('school_motto')}</Text>
                            </View>

                            {/* Login Card */}
                            <Animated.View style={[s.card, { transform: [{ translateX: shakeAnim }] }]}>

                                {/* Error Box */}
                                {!!error && (
                                    <View style={s.errorBox}>
                                        <Text style={s.errorText}>⚠️  {error}</Text>
                                    </View>
                                )}

                                {/* Username Field */}
                                <Text style={s.label}>USERNAME</Text>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => usernameRef.current?.focus()}
                                    style={[s.inputWrap, focusedField === 'username' && s.inputWrapFocused]}
                                >
                                    <Text style={s.inputIcon}>👤</Text>
                                    <TextInput
                                        ref={usernameRef}
                                        style={s.input}
                                        placeholder="Enter your username"
                                        placeholderTextColor="#475569"
                                        value={username}
                                        onChangeText={setUsername}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        returnKeyType="next"
                                        onSubmitEditing={() => passwordRef.current?.focus()}
                                        onFocus={() => setFocusedField('username')}
                                        onBlur={() => setFocusedField(null)}
                                        selectionColor="#8B5CF6"
                                    />
                                </TouchableOpacity>

                                {/* Password Field */}
                                <Text style={[s.label, { marginTop: 14 }]}>PASSWORD</Text>
                                <TouchableOpacity
                                    activeOpacity={1}
                                    onPress={() => passwordRef.current?.focus()}
                                    style={[s.inputWrap, focusedField === 'password' && s.inputWrapFocused]}
                                >
                                    <Text style={s.inputIcon}>🔒</Text>
                                    <TextInput
                                        ref={passwordRef}
                                        style={s.input}
                                        placeholder="Enter your password"
                                        placeholderTextColor="#475569"
                                        value={password}
                                        onChangeText={setPassword}
                                        secureTextEntry={!showPassword}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        returnKeyType="go"
                                        onSubmitEditing={handleLogin}
                                        onFocus={() => setFocusedField('password')}
                                        onBlur={() => setFocusedField(null)}
                                        selectionColor="#8B5CF6"
                                    />
                                    <TouchableOpacity
                                        onPress={() => setShowPassword(v => !v)}
                                        style={s.eyeBtn}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                    >
                                        <Text style={s.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                                    </TouchableOpacity>
                                </TouchableOpacity>

                                {/* Login Button */}
                                <TouchableOpacity
                                    onPress={handleLogin}
                                    disabled={loading}
                                    style={{ marginTop: 24 }}
                                    activeOpacity={0.85}
                                >
                                    <LinearGradient
                                        colors={loading ? ['#374151', '#374151'] : ['#4F46E5', '#6D28D9']}
                                        style={s.loginBtn}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        {loading
                                            ? <ActivityIndicator color="#FFF" />
                                            : <Text style={s.loginText}>SECURE LOGIN →</Text>
                                        }
                                    </LinearGradient>
                                </TouchableOpacity>
                            </Animated.View>

                            {/* Footer */}
                            <Text style={s.footer}>Tana Hayk School Management Platform</Text>
                        </Animated.View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    orb: {
        position: 'absolute',
        width: height * 0.4,
        height: height * 0.4,
        borderRadius: height * 0.2,
        opacity: 0.15,
    },
    scrollContent: {
        paddingHorizontal: 24,
        flexGrow: 1,
        justifyContent: 'center',
        paddingVertical: 20,
    },

    brandingWrapper: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoCircle: {
        width: 88,
        height: 88,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 18,
        elevation: 14,
        shadowColor: '#4F46E5',
        shadowOpacity: 0.5,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
    },
    schoolName: {
        color: '#F1F5F9',
        fontSize: 24,
        fontWeight: '900',
        textAlign: 'center',
        letterSpacing: -0.5,
        lineHeight: 30,
    },
    established: {
        color: '#F59E0B',
        fontSize: 11,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginTop: 8,
    },
    motto: {
        color: '#64748B',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
        fontStyle: 'italic',
    },

    card: {
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderRadius: 28,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
        padding: 24,
        elevation: 15,
        shadowColor: '#000',
        shadowOpacity: 0.4,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
    },

    errorBox: {
        backgroundColor: 'rgba(239,68,68,0.12)',
        borderWidth: 1,
        borderColor: 'rgba(239,68,68,0.25)',
        borderRadius: 14,
        padding: 14,
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    errorText: {
        color: '#F87171',
        fontSize: 13,
        fontWeight: '700',
        flex: 1,
    },

    label: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.5,
        color: '#64748B',
        marginBottom: 8,
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.10)',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: Platform.OS === 'ios' ? 14 : 4,
    },
    inputWrapFocused: {
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139,92,246,0.08)',
    },
    inputIcon: {
        fontSize: 16,
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: '#F1F5F9',
        fontSize: 15,
        fontWeight: '500',
        paddingVertical: Platform.OS === 'ios' ? 0 : 10,
    },
    eyeBtn: {
        paddingLeft: 10,
        paddingVertical: 4,
    },
    eyeIcon: {
        fontSize: 18,
    },

    loginBtn: {
        paddingVertical: 17,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#4F46E5',
        shadowOpacity: 0.5,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
    },
    loginText: {
        color: '#FFFFFF',
        fontWeight: '900',
        fontSize: 15,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },

    footer: {
        textAlign: 'center',
        color: '#334155',
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginTop: 28,
        marginBottom: 10,
    },
});
