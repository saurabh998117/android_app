import { Redirect, Stack } from 'expo-router';
import { useAuth } from '../../components/AuthContext';
import { Text, View } from 'react-native';

export default function AppLayout() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <View style={{ flex: 1, justifyContent: 'center' }}><Text>Loading...</Text></View>;
    }

    if (!user) {
        return <Redirect href="/" />;
    }

    return (
        <Stack>
            <Stack.Screen name="admin/dashboard" options={{ title: 'Admin' }} />
            <Stack.Screen name="employee/dashboard" options={{ title: 'Employee' }} />
        </Stack>
    );
}
