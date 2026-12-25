import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { DoctorSearchScreen } from '../screens/DoctorSearchScreen';
import { BookingScreen } from '../screens/BookingScreen';
import { VideoCallScreen } from '../screens/VideoCallScreen';
import { PaymentModal } from '../components/PaymentModal';
import { CreatePrescriptionScreen } from '../screens/CreatePrescriptionScreen';
import { PrescriptionViewScreen } from '../screens/PrescriptionViewScreen';
import { PatientDashboardScreen } from '../screens/PatientDashboardScreen';
import { DoctorDashboardScreen } from '../screens/DoctorDashboardScreen';
import { DoctorMapDetailScreen } from '../screens/DoctorMapDetailScreen';
import { authService } from '../api/authService';

export const AppNavigator = () => {
  const [currentScreen, setCurrentScreen] = useState<string>('PatientDashboard');
  const [screenParams, setScreenParams] = useState<any>({});
  const [userRole, setUserRole] = useState<'PATIENT' | 'DOCTOR' | 'ADMIN'>('PATIENT');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const u = await authService.getCurrentUser();
        if (u) {
          setUserRole(u.role);
          if (u.role === 'DOCTOR') {
            setCurrentScreen('DoctorDashboard');
          }
        }
      } catch (err) {
        console.error('Navigation Auth Error:', err);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const navigate = (screenName: string, params?: any) => {
    setScreenParams(params || {});
    setCurrentScreen(screenName);
  };

  const goBack = () => {
    if (userRole === 'DOCTOR') {
      setCurrentScreen('DoctorDashboard');
    } else {
      setCurrentScreen('PatientDashboard');
    }
  };

  const navProps = {
    navigation: { navigate, goBack },
    route: { params: screenParams },
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' }}>
        <ActivityIndicator size="large" color="#0284C7" />
      </View>
    );
  }

  switch (currentScreen) {
    case 'DoctorMapDetailScreen':
      return <DoctorMapDetailScreen {...navProps} />;
    case 'DoctorSearchScreen':
      return <DoctorSearchScreen {...navProps} />;
    case 'BookingScreen':
      return <BookingScreen {...navProps} />;
    case 'VideoCallScreen':
      return <VideoCallScreen {...navProps} />;
    case 'PaymentModal':
      return <PaymentModal {...navProps} />;
    case 'CreatePrescriptionScreen':
      return <CreatePrescriptionScreen {...navProps} />;
    case 'PrescriptionViewScreen':
      return <PrescriptionViewScreen {...navProps} />;
    case 'DoctorDashboard':
      return <DoctorDashboardScreen {...navProps} />;
    case 'PatientDashboard':
    default:
      return <PatientDashboardScreen {...navProps} />;
  }
};
