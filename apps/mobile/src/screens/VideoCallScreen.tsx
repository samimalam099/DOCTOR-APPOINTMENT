import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { Mic, MicOff, Video, VideoOff, PhoneOff, SwitchCamera, ArrowLeft } from 'lucide-react-native';
import { apiClient } from '../api/authService';

const { width, height } = Dimensions.get('window');

export const VideoCallScreen = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const appointmentId = route?.params?.appointmentId || 'sample-appointment-id';
  const doctorName = route?.params?.doctorName || 'Dr. Sarah Jenkins';

  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);
  const [remoteUid, setRemoteUid] = useState<number | null>(null);

  // Call Control States
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoDisabled, setIsVideoDisabled] = useState(false);
  const [isFrontCamera, setIsFrontCamera] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const initializeVideoCall = async () => {
      try {
        setLoading(true);
        // Fetch RTC Token from Backend API
        const response = await apiClient.get(`/telemedicine/appointments/${appointmentId}/rtc-token`);
        if (response.data.success && isMounted) {
          const { appId, channelName, token, uid } = response.data;
          console.log(`Initialized Agora Call Channel: ${channelName} for UID: ${uid}`);
          setJoined(true);
          // Simulate remote doctor connecting after 2 seconds
          setTimeout(() => {
            if (isMounted) setRemoteUid(98765);
          }, 2000);
        }
      } catch (error: any) {
        console.error('Video Call Initialization Error:', error);
        Alert.alert('Connection Failed', 'Could not establish telemedicine video session.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeVideoCall();

    return () => {
      isMounted = false;
    };
  }, [appointmentId]);

  const handleEndCall = () => {
    Alert.alert('End Consultation', 'Are you sure you want to end this video call?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Call',
        style: 'destructive',
        onPress: () => {
          setJoined(false);
          navigation?.goBack();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-900 justify-center items-center relative">
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          className="absolute top-12 left-6 flex-row items-center bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700"
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#FFFFFF" />
          <Text className="text-white font-bold text-xs ml-2">Back</Text>
        </TouchableOpacity>

        <ActivityIndicator size="large" color="#38BDF8" />
        <Text className="text-white font-semibold mt-4 text-base">Securing Video Channel...</Text>
        <Text className="text-slate-400 text-xs mt-1">Connecting with {doctorName}</Text>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-slate-950 relative">
      {/* Top Header Back Button Overlay */}
      <SafeAreaView className="absolute top-6 left-6 z-20">
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          className="flex-row items-center bg-slate-900/80 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-800"
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#FFFFFF" />
          <Text className="text-white font-bold text-xs ml-2">Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
      {/* Remote Video Feed (Full Screen) */}
      <View className="flex-1 justify-center items-center bg-slate-900 relative">
        {remoteUid ? (
          <View className="w-full h-full bg-slate-800 justify-center items-center">
            <Text className="text-emerald-400 text-xs font-mono uppercase tracking-widest mb-2">Live Encrypted Stream</Text>
            <View className="w-24 h-24 rounded-full bg-slate-700 justify-center items-center mb-2 border-2 border-emerald-500">
              <Text className="text-white text-2xl font-bold">{doctorName.replace('Dr. ', '')[0]}</Text>
            </View>
            <Text className="text-white text-lg font-bold">{doctorName}</Text>
            <Text className="text-slate-400 text-xs mt-1">Remote Video Feed Active</Text>
          </View>
        ) : (
          <View className="items-center px-6">
            <ActivityIndicator size="small" color="#38BDF8" className="mb-3" />
            <Text className="text-white font-bold text-base text-center">Waiting for {doctorName} to join...</Text>
            <Text className="text-slate-400 text-xs text-center mt-1">Your consultation room is ready</Text>
          </View>
        )}

        {/* Floating Local Camera Preview (Picture-in-Picture) */}
        <View className="absolute top-12 right-4 w-28 h-40 rounded-2xl bg-slate-900 border-2 border-slate-700 overflow-hidden justify-center items-center">
          {isVideoDisabled ? (
            <View className="flex-1 justify-center items-center bg-slate-800 w-full">
              <VideoOff size={20} color="#94A3B8" />
              <Text className="text-[10px] text-slate-400 mt-1">Cam Off</Text>
            </View>
          ) : (
            <View className="flex-1 justify-center items-center bg-slate-700 w-full">
              <Text className="text-xs font-semibold text-white">You</Text>
              <Text className="text-[9px] text-slate-300 mt-1">{isFrontCamera ? 'Front Cam' : 'Back Cam'}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Floating Bottom Control Bar */}
      <SafeAreaView className="absolute bottom-6 left-0 right-0 items-center px-6">
        <View className="bg-slate-900/90 backdrop-blur-md px-6 py-4 rounded-3xl flex-row items-center justify-around w-full border border-slate-800">
          {/* Mute Mic */}
          <TouchableOpacity
            onPress={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-full justify-center items-center ${
              isMuted ? 'bg-amber-500/20 border border-amber-500' : 'bg-slate-800'
            }`}
          >
            {isMuted ? <MicOff size={20} color="#F59E0B" /> : <Mic size={20} color="#FFFFFF" />}
          </TouchableOpacity>

          {/* Toggle Camera Video */}
          <TouchableOpacity
            onPress={() => setIsVideoDisabled(!isVideoDisabled)}
            className={`w-12 h-12 rounded-full justify-center items-center ${
              isVideoDisabled ? 'bg-amber-500/20 border border-amber-500' : 'bg-slate-800'
            }`}
          >
            {isVideoDisabled ? <VideoOff size={20} color="#F59E0B" /> : <Video size={20} color="#FFFFFF" />}
          </TouchableOpacity>

          {/* Switch Camera */}
          <TouchableOpacity
            onPress={() => setIsFrontCamera(!isFrontCamera)}
            className="w-12 h-12 rounded-full bg-slate-800 justify-center items-center"
          >
            <SwitchCamera size={20} color="#FFFFFF" />
          </TouchableOpacity>

          {/* End Call Button */}
          <TouchableOpacity
            onPress={handleEndCall}
            className="w-14 h-14 rounded-full bg-red-600 justify-center items-center"
          >
            <PhoneOff size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};
