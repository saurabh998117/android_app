import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../../components/AuthContext';
import { Stack } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

export default function EmployeeDashboard() {
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState<any[]>([]);

    useEffect(() => {
        if (user?.uid) loadTasks();
    }, [user]);

    const loadTasks = async () => {
        try {
            const tasksStr = await AsyncStorage.getItem('mock_db_tasks');
            const allTasks = tasksStr ? JSON.parse(tasksStr) : [];
            const myTasks = allTasks.filter((t: any) => t.assignedToId === user?.uid);
            setTasks(myTasks);
        } catch (e) {
            console.error(e);
        }
    };

    const updateStatus = async (taskId: string, newStatus: string) => {
        try {
            const tasksStr = await AsyncStorage.getItem('mock_db_tasks');
            const allTasks = tasksStr ? JSON.parse(tasksStr) : [];

            const idx = allTasks.findIndex((t: any) => t.id === taskId);
            if (idx !== -1) {
                allTasks[idx].status = newStatus;
                await AsyncStorage.setItem('mock_db_tasks', JSON.stringify(allTasks));
                loadTasks(); // Refresh
            }
        } catch (e) {
            console.error(e);
        }
    };

    const completedCount = tasks.filter(t => t.status === 'Completed').length;
    const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

    return (
        <ScrollView style={styles.container}>
            <Stack.Screen options={{
                title: 'My Dashboard', headerRight: () => (
                    <TouchableOpacity onPress={logout}><Text style={{ color: 'red' }}>Logout</Text></TouchableOpacity>
                )
            }} />
            <StatusBar style="dark" />

            {/* Progress Card */}
            <View style={styles.progressCard}>
                <View style={styles.progressRow}>
                    <View>
                        <Text style={styles.progressLabel}>My Progress</Text>
                        <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.progressCount}>{tasks.length - completedCount}</Text>
                        <Text style={styles.progressLabel}>Remaining</Text>
                    </View>
                </View>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                </View>
            </View>

            <Text style={styles.sectionTitle}>My Tasks</Text>
            {tasks.length === 0 ? (
                <Text style={styles.emptyText}>No tasks assigned yet.</Text>
            ) : (
                tasks.map(task => (
                    <View key={task.id} style={styles.taskCard}>
                        <View style={styles.taskHeader}>
                            <Text style={styles.taskTitle}>{task.title}</Text>
                            <Text style={[styles.priorityBadge, {
                                color: task.priority === 'High' ? 'red' : 'orange'
                            }]}>{task.priority}</Text>
                        </View>
                        <Text style={styles.taskDesc}>{task.description}</Text>

                        <View style={styles.actionRow}>
                            {task.status === 'Pending' && (
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#1E88E5' }]} onPress={() => updateStatus(task.id, 'In Progress')}>
                                    <Text style={styles.btnText}>Start</Text>
                                </TouchableOpacity>
                            )}
                            {task.status === 'In Progress' && (
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#43A047' }]} onPress={() => updateStatus(task.id, 'Completed')}>
                                    <Text style={styles.btnText}>Complete</Text>
                                </TouchableOpacity>
                            )}
                            {task.status === 'Completed' && (
                                <Text style={styles.completedText}>✓ Completed</Text>
                            )}
                        </View>
                    </View>
                ))
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
    progressCard: { backgroundColor: '#1565C0', padding: 20, borderRadius: 16, marginBottom: 24 },
    progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    progressLabel: { color: '#BBDEFB' },
    progressPercent: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
    progressCount: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
    progressBarBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 4 },
    progressBarFill: { height: 8, backgroundColor: '#fff', borderRadius: 4 },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
    emptyText: { color: '#999', textAlign: 'center', marginTop: 20 },
    taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 2 },
    taskHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    taskTitle: { fontSize: 16, fontWeight: 'bold' },
    priorityBadge: { fontWeight: 'bold', fontSize: 12 },
    taskDesc: { color: '#666', marginBottom: 12 },
    actionRow: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12, alignItems: 'center' },
    actionBtn: { paddingVertical: 8, paddingHorizontal: 24, borderRadius: 8 },
    btnText: { color: '#fff', fontWeight: 'bold' },
    completedText: { color: 'green', fontWeight: 'bold' },
});
