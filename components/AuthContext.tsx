import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

// Defines the shape of the user object
export interface AppUser {
    uid: string;
    email: string;
    name: string;
    role: 'admin' | 'employee' | 'intern';
}

interface AuthContextType {
    user: AppUser | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string, role: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AppUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load user from persistent storage on mount
    useEffect(() => {
        async function loadUser() {
            try {
                const storedUser = await AsyncStorage.getItem('user');
                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                }
            } catch (e) {
                console.error('Failed to load user', e);
            } finally {
                setIsLoading(false);
            }
        }
        loadUser();
    }, []);

    const login = async (email: string, password: string) => {
        setIsLoading(true);
        try {
            // MOCK LOGIN LOGIC
            // In a real app, verify against Firebase here.
            // For Demo, check "mock_db_users" in AsyncStorage

            const dbStr = await AsyncStorage.getItem('mock_db_users');
            const db = dbStr ? JSON.parse(dbStr) : {};

            // Find user
            const foundUser = Object.values(db).find((u: any) => u.email === email && u.password === password) as AppUser | undefined;

            if (foundUser) {
                const userData = { uid: foundUser.uid, email: foundUser.email, name: foundUser.name, role: foundUser.role };
                setUser(userData);
                await AsyncStorage.setItem('user', JSON.stringify(userData));

                // Navigation based on role
                if (userData.role === 'admin') router.replace('/(app)/admin/dashboard');
                else router.replace('/(app)/employee/dashboard');
            } else {
                throw new Error('Invalid credentials'); // Simple error
            }
        } catch (e) {
            alert('Login Failed: ' + (e as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (email: string, password: string, name: string, role: string) => {
        setIsLoading(true);
        try {
            const dbStr = await AsyncStorage.getItem('mock_db_users');
            const db = dbStr ? JSON.parse(dbStr) : {};

            const uid = 'user_' + Date.now();
            const newUser = { uid, email, password, name, role };

            db[uid] = newUser;
            await AsyncStorage.setItem('mock_db_users', JSON.stringify(db));

            // Auto login
            const userData = { uid, email, name, role: role as any };
            setUser(userData);
            await AsyncStorage.setItem('user', JSON.stringify(userData));

            if (role === 'admin') router.replace('/(app)/admin/dashboard');
            else router.replace('/(app)/employee/dashboard');

        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setUser(null);
        await AsyncStorage.removeItem('user');
        router.replace('/');
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
