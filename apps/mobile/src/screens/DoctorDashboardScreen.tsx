import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Calendar, Video, FilePlus, DollarSign, Users, Clock, CheckCircle, ArrowLeft } from 'lucide-react-native';
import { apiClient, authService } from '../api/authService';

export const DoctorDashboardScreen = ({ navigation }: { navigation?: any }) => {
  const [user, setUser] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDoctorDashboard = async () => {
      try {
        const u = await authService.getCurrentUser();
        setUser(u);

        const res = await apiClient.get('/appointments/doctor-queue');
        if (res.data.success) {
          setQueue(res.data.data);
        }
      } catch (err) {
        console.error('Error loading doctor dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDoctorDashboard();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {/* Top Navigation Bar with Back Button */}
      <View className="px-4 pt-3 pb-1">
        <TouchableOpacity
          onPress={() => navigation?.navigate('PatientDashboard')}
          className="flex-row items-center bg-white px-3 py-2 rounded-xl border border-slate-200 self-start"
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#0F172A" />
          <Text className="text-slate-900 font-bold text-xs ml-1.5">Back to Patient Portal</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* Doctor Header & Availability Toggle */}
        <View className="bg-slate-900 rounded-3xl p-5 mb-6">
          <View className="flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-xs text-blue-400 font-semibold uppercase tracking-wider">Doctor Portal</Text>
              <Text className="text-xl font-bold text-white mt-1">Dr. {user?.name || 'Practitioner'}</Text>
            </View>

            {/* Online / Offline Switch */}
            <View className="flex-row items-center bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
              <Text className={`text-xs font-bold mr-2 ${isOnline ? 'text-emerald-400' : 'text-slate-400'}`}>
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </Text>
              <Switch
                value={isOnline}
                onValueChange={setIsOnline}
                trackColor={{ false: '#475569', true: '#10B981' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Earnings Overview Strip */}
          <View className="flex-row justify-between pt-3 border-t border-slate-800">
            <View>
              <Text className="text-[10px] text-slate-400 uppercase">Today's Patients</Text>
              <Text className="text-lg font-bold text-white">8 Consultations</Text>
            </View>
            <View className="items-end">
              <Text className="text-[10px] text-slate-400 uppercase">Estimated Earnings</Text>
              <Text className="text-lg font-bold text-emerald-400">$640.00</Text>
            </View>
          </View>
        </View>

        {/* Schedule Queue Section */}
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-base font-bold text-slate-900">Today's Consultation Queue</Text>
          <Text className="text-xs font-semibold text-slate-400">Real-Time Sync</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#0284C7" className="py-6" />
        ) : queue.length > 0 ? (
          queue.map((item) => (
            <View key={item.id} className="bg-white rounded-2xl p-4 mb-3 border border-slate-200">
              <View className="flex-row justify-between items-center pb-2 border-b border-slate-100 mb-2">
                <Text className="text-xs font-bold text-blue-600">Slot: {item.timeSlot}</Text>
                <View className="bg-slate-100 px-2 py-0.5 rounded-full">
                  <Text className="text-[10px] font-bold text-slate-600 uppercase">{item.status}</Text>
                </View>
              </View>

              <Text className="text-sm font-bold text-slate-900">Patient: {item.patient?.name}</Text>
              <Text className="text-xs text-slate-500 mt-0.5">Notes: {item.notes || 'General Checkup'}</Text>

              <View className="flex-row justify-between items-center mt-3 pt-2 border-t border-slate-100">
                <TouchableOpacity
                  onPress={() => navigation?.navigate('VideoCallScreen', { appointmentId: item.id, doctorName: user?.name })}
                  className="bg-emerald-600 px-4 py-2 rounded-xl flex-row items-center"
                >
                  <Video size={14} color="#FFFFFF" />
                  <Text className="text-white font-semibold text-xs ml-1">Start Video</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => navigation?.navigate('CreatePrescriptionScreen', { appointmentId: item.id, patientName: item.patient?.name })}
                  className="bg-blue-600 px-4 py-2 rounded-xl flex-row items-center"
                >
                  <FilePlus size={14} color="#FFFFFF" />
                  <Text className="text-white font-semibold text-xs ml-1">Rx Prescription</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View className="bg-white rounded-2xl p-6 border border-slate-200 items-center">
            <Users size={32} color="#94A3B8" />
            <Text className="text-sm font-bold text-slate-700 mt-2">Queue is Empty</Text>
            <Text className="text-xs text-slate-400 text-center mt-1">No pending appointments for today</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
