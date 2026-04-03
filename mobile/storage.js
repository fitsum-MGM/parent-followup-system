import { Platform } from 'react-native';
import * as ExpoSecureStore from 'expo-secure-store';

const getItemAsync = async (key) => {
    if (Platform.OS === 'web') {
        try {
            if (typeof localStorage !== 'undefined') {
                return localStorage.getItem(key);
            }
        } catch (e) {
            return null;
        }
        return null;
    }
    return await ExpoSecureStore.getItemAsync(key);
};

const setItemAsync = async (key, value) => {
    if (Platform.OS === 'web') {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(key, value);
            }
        } catch (e) {}
        return;
    }
    await ExpoSecureStore.setItemAsync(key, value);
};

const deleteItemAsync = async (key) => {
    if (Platform.OS === 'web') {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.removeItem(key);
            }
        } catch (e) {}
        return;
    }
    await ExpoSecureStore.deleteItemAsync(key);
};

export default {
    getItemAsync,
    setItemAsync,
    deleteItemAsync,
    getValueWithKeyAsync: getItemAsync
};
