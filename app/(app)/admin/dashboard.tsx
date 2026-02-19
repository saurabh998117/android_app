import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { useAuth } from '../../../components/AuthContext';
import { Stack, router } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

export default function AdmindDashboard() {
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState<any[]>([]);
    const [employees, setEmployees] = useState<any[]>([]);
    const [isAssigning, setIsAssigning] = useState(false);

    // New Task State
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [assignedTo, setAssignedTo] = useState('');
    const [priority, setPriority] = useState('Medium');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Load Users
            const usersStr = await AsyncStorage.getItem('mock_db_users');
            const users = usersStr ? JSON.parse(usersStr) : {};
            const empList = Object.values(users).filter((u: any) => u.role === 'employee' || u.role === 'intern');
            setEmployees(empList);

            // Load Tasks
            const tasksStr = await AsyncStorage.getItem('mock_db_tasks');
            const taskList = tasksStr ? JSON.parse(tasksStr) : [];
            setTasks(taskList);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAssign = async () => {
        if (!title || !desc || !assignedTo) return Alert.alert('Error', 'Fill all fields');

        try {
            const dbStr = await AsyncStorage.getItem('mock_db_tasks');
            const db = dbStr ? JSON.parse(dbStr) : [];

            const assignedUser = employees.find((e: any) => e.uid === assignedTo);

            const newTask = {
                id: 'task_' + Date.now(),
                title,
                description: desc,
                assignedToId: assignedTo,
                assignedToName: assignedUser?.name || 'Unknown',
                priority,
                status: 'Pending',
                createdAt: Date.now(),
                isUrgent: false // simplified for mobile demo
            };

            db.push(newTask);
            await AsyncStorage.setItem('mock_db_tasks', JSON.stringify(db));

            setTasks(db);
            setIsAssigning(false);
            setTitle('');
            setDesc('');
            setAssignedTo('');
            Alert.alert('Success', 'Task Assigned');
        } catch (e) {
            console.error(e);
        }
    };

    const deleteTask = async (id: string) => {
        const newTasks = tasks.filter(t => t.id !== id);
        setTasks(newTasks);
        await AsyncStorage.setItem('mock_db_tasks', JSON.stringify(newTasks));
    };

    return (
        <ScrollView style={styles.container}>
            <Stack.Screen options={{
                title: 'Admin Dashboard', headerRight: () => (
                    <TouchableOpacity onPress={logout}><Text style={{ color: 'red' }}>Logout</Text></TouchableOpacity>
                )
            }} />
            <StatusBar style="dark" />

            {/* Stats */}
            <View style={styles.statsRow}>
                <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
                    <Text style={styles.statNum}>{employees.length}</Text>
                    <Text style={styles.statLabel}>Staff</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
                    <Text style={styles.statNum}>{tasks.length}</Text>
                    <Text style={styles.statLabel}>Tasks</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.addBtn} onPress={() => setIsAssigning(!isAssigning)}>
                <Text style={styles.addBtnText}>{isAssigning ? 'Cancel Assignment' : '+ Assign New Task'}</Text>
            </TouchableOpacity>

            {isAssigning && (
                <View style={styles.formCard}>
                    <TextInput style={styles.input} placeholder="Task Title" value={title} onChangeText={setTitle} />
                    <TextInput style={[styles.input, { height: 80 }]} multiline placeholder="Description" value={desc} onChangeText={setDesc} />

                    <Text style={styles.label}>Assign To (Enter UID below for now):</Text>
                    {/* Detailed dropdown is hard in pure RN without library, simplified to list selection */}
                    <ScrollView horizontal style={{ marginBottom: 10 }} showsHorizontalScrollIndicator={false}>
                        {employees.map(e => (
                            <TouchableOpacity
                                key={e.uid}
                                style={[styles.chip, assignedTo === e.uid && styles.chipActive]}
                                onPress={() => setAssignedTo(e.uid)}
                            >
                                <Text style={[styles.chipText, assignedTo === e.uid && { color: '#fff' }]}>{e.name}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <TouchableOpacity style={styles.submitBtn} onPress={handleAssign}>
                        <Text style={styles.submitBtnText}>Assign Task</Text>
                    </TouchableOpacity>
                </View>
            )}

            <Text style={styles.sectionTitle}>Task Monitor</Text>
            {tasks.map(task => (
                <View key={task.id} style={styles.taskCard}>
                    <View style={styles.taskHeader}>
                        <Text style={styles.taskTitle}>{task.title}</Text>
                        <TouchableOpacity onPress={() => deleteTask(task.id)}>
                            <Text style={{ color: 'red' }}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.taskDesc}>{task.description}</Text>
                    <View style={styles.taskFooter}>
                        <Text style={styles.taskMeta}>To: {task.assignedToName}</Text>
                        <Text style={[styles.statusBadge, {
                            color: task.status === 'Completed' ? 'green' : 'orange'
                        }]}>{task.status}</Text>
                    </View>
                </View>
            ))}
            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa', padding: 16 },
    statsRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
    statCard: { flex: 1, padding: 20, borderRadius: 12, alignItems: 'center' },
    statNum: { fontSize: 24, fontWeight: 'bold' },
    statLabel: { color: '#666' },
    addBtn: { backgroundColor: '#1E88E5', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
    addBtnText: { color: '#fff', fontWeight: 'bold' },
    formCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 20 },
    input: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 8, marginBottom: 12 },
    label: { marginBottom: 8, color: '#666' },
    chip: { padding: 8, backgroundColor: '#e0e0e0', borderRadius: 20, marginRight: 8 },
    chipActive: { backgroundColor: '#1E88E5' },
    chipText: { color: '#333' },
    submitBtn: { backgroundColor: '#43A047', padding: 12, borderRadius: 8, alignItems: 'center' },
    submitBtnText: { color: '#fff', fontWeight: 'bold' },
    sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
    taskCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, elevation: 2 },
    taskHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    taskTitle: { fontSize: 16, fontWeight: 'bold' },
    taskDesc: { color: '#666', marginBottom: 12 },
    taskFooter: { flexDirection: 'row', justifyContent: 'space-between' },
    taskMeta: { fontSize: 12, color: '#999' },
    statusBadge: { fontWeight: 'bold', fontSize: 12 },
});
