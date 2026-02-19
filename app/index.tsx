import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { useAuth } from '../components/AuthContext';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function LoginScreen() {
    const { login, register, isLoading } = useAuth();
    const [isRegistering, setIsRegistering] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('employee'); // Default

    const handleAuth = () => {
        if (isRegistering) {
            if (!name || !email || !password) return alert('Fill all fields');
            register(email, password, name, role);
        } else {
            if (!email || !password) return alert('Fill all fields');
            login(email, password);
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar style="auto" />

            <View style={styles.header}>
                <View style={styles.logoCircle} />
                <Text style={styles.title}>White Circle Group</Text>
                <Text style={styles.subtitle}>Mobile Task Manager</Text>
            </View>

            <View style={styles.form}>
                {isRegistering && (
                    <>
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            value={name}
                            onChangeText={setName}
                        />
                        <View style={styles.roleContainer}>
                            <Text style={styles.label}>Select Role:</Text>
                            <View style={styles.roleButtons}>
                                {['admin', 'employee'].map((r) => (
                                    <TouchableOpacity
                                        key={r}
                                        style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                                        onPress={() => setRole(r)}
                                    >
                                        <Text style={[styles.roleText, role === r && styles.roleTextActive]}>
                                            {r.charAt(0).toUpperCase() + r.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </>
                )}

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.button} onPress={handleAuth} disabled={isLoading}>
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            {isRegistering ? 'Create Account' : 'Login'}
                        </Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.switchBtn}
                    onPress={() => setIsRegistering(!isRegistering)}
                >
                    <Text style={styles.switchText}>
                        {isRegistering ? 'Already have an account? Login' : 'Need an account? Register'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#1E88E5', // Blue
        marginBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginTop: 4,
    },
    form: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    input: {
        backgroundColor: '#F9F9F9',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    roleContainer: {
        marginBottom: 16,
    },
    label: {
        marginBottom: 8,
        color: '#666',
    },
    roleButtons: {
        flexDirection: 'row',
        gap: 10,
    },
    roleBtn: {
        flex: 1,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#1E88E5',
        alignItems: 'center',
    },
    roleBtnActive: {
        backgroundColor: '#1E88E5',
    },
    roleText: {
        color: '#1E88E5',
        fontWeight: '600',
    },
    roleTextActive: {
        color: '#fff',
    },
    button: {
        backgroundColor: '#1E88E5',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    switchBtn: {
        marginTop: 16,
        alignItems: 'center',
    },
    switchText: {
        color: '#1E88E5',
        fontSize: 14,
    },
});
