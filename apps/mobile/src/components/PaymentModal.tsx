import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { CreditCard, ShieldCheck, CheckCircle, Lock, ArrowLeft } from 'lucide-react-native';
import { apiClient } from '../api/authService';

export const PaymentModal = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const appointmentId = route?.params?.appointmentId || 'sample-appointment-id';
  const doctorName = route?.params?.doctorName || 'Dr. Sarah Jenkins';
  const amount = route?.params?.amount || 75.0;
  const date = route?.params?.date || '2026-08-25';
  const timeSlot = route?.params?.timeSlot || '10:30';

  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'APPLE_PAY' | 'GOOGLE_PAY' | 'UPI'>('CARD');
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handlePayNow = async () => {
    try {
      setProcessing(true);

      // 1. Request Payment Intent from Backend
      const intentRes = await apiClient.post('/payments/create-intent', {
        appointmentId,
        amount,
      });

      if (intentRes.data.success) {
        // 2. Confirm Payment with Backend
        const confirmRes = await apiClient.post('/payments/confirm', {
          appointmentId,
        });

        if (confirmRes.data.success) {
          setCompleted(true);
        }
      }
    } catch (error: any) {
      console.error('Payment Error:', error);
      Alert.alert('Payment Failed', 'Transaction could not be completed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (completed) {
    return (
      <SafeAreaView className="flex-1 bg-slate-900 justify-center items-center px-6">
        <View className="w-20 h-20 rounded-full bg-emerald-500/20 justify-center items-center mb-6 border-2 border-emerald-500">
          <CheckCircle size={48} color="#10B981" />
        </View>
        <Text className="text-2xl font-bold text-white text-center">Payment Confirmed!</Text>
        <Text className="text-slate-400 text-sm text-center mt-2 mb-8">
          Your consultation with {doctorName} is confirmed for {date} at {timeSlot}.
        </Text>

        <TouchableOpacity
          onPress={() => navigation?.navigate('VideoCallScreen', { appointmentId, doctorName })}
          className="w-full bg-blue-600 py-4 rounded-xl items-center"
        >
          <Text className="text-white font-bold text-base">Enter Video Consultation</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="p-4 flex-row items-center border-b border-slate-200 bg-white">
        <TouchableOpacity onPress={() => navigation?.goBack()} className="mr-3">
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900">Secure Checkout</Text>
      </View>

      <View className="p-5 flex-1 justify-between">
        <View>
          {/* Summary Card */}
          <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-6">
            <Text className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Order Details</Text>
            <View className="flex-row justify-between py-1">
              <Text className="text-xs text-slate-600">Consultation Fee</Text>
              <Text className="text-xs font-semibold text-slate-900">${amount.toFixed(2)}</Text>
            </View>
            <View className="flex-row justify-between py-1">
              <Text className="text-xs text-slate-600">Platform Service Fee</Text>
              <Text className="text-xs font-semibold text-slate-900">$0.00</Text>
            </View>
            <View className="flex-row justify-between py-2 mt-2 border-t border-slate-100">
              <Text className="text-sm font-bold text-slate-900">Total Amount</Text>
              <Text className="text-base font-bold text-emerald-600">${amount.toFixed(2)}</Text>
            </View>
          </View>

          {/* Payment Method Selector */}
          <Text className="text-sm font-bold text-slate-900 mb-3">Select Payment Method</Text>

          {/* Credit/Debit Card */}
          <TouchableOpacity
            onPress={() => setPaymentMethod('CARD')}
            className={`p-4 rounded-xl mb-3 flex-row items-center justify-between border ${
              paymentMethod === 'CARD' ? 'bg-blue-50 border-blue-600' : 'bg-white border-slate-200'
            }`}
          >
            <View className="flex-row items-center">
              <CreditCard size={20} color={paymentMethod === 'CARD' ? '#0284C7' : '#64748B'} />
              <Text className="ml-3 font-semibold text-slate-800 text-sm">Credit / Debit Card</Text>
            </View>
            {paymentMethod === 'CARD' && <View className="w-3 h-3 rounded-full bg-blue-600" />}
          </TouchableOpacity>

          {/* Mobile Wallets */}
          <TouchableOpacity
            onPress={() => setPaymentMethod('APPLE_PAY')}
            className={`p-4 rounded-xl mb-3 flex-row items-center justify-between border ${
              paymentMethod === 'APPLE_PAY' ? 'bg-blue-50 border-blue-600' : 'bg-white border-slate-200'
            }`}
          >
            <View className="flex-row items-center">
              <ShieldCheck size={20} color={paymentMethod === 'APPLE_PAY' ? '#0284C7' : '#64748B'} />
              <Text className="ml-3 font-semibold text-slate-800 text-sm">Apple Pay / Google Pay</Text>
            </View>
            {paymentMethod === 'APPLE_PAY' && <View className="w-3 h-3 rounded-full bg-blue-600" />}
          </TouchableOpacity>
        </View>

        {/* Pay Button */}
        <View>
          <View className="flex-row items-center justify-center mb-4">
            <Lock size={12} color="#64748B" />
            <Text className="text-[11px] text-slate-500 ml-1">256-Bit SSL Encrypted Native Payment Sheet</Text>
          </View>
          <TouchableOpacity
            disabled={processing}
            onPress={handlePayNow}
            className="w-full bg-emerald-600 py-4 rounded-xl items-center flex-row justify-center"
          >
            {processing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white font-bold text-base">Pay ${amount.toFixed(2)} & Confirm</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};
