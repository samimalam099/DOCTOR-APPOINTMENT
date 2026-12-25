import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { FileText, Download, Share2, Pill, CheckCircle2, ArrowLeft } from 'lucide-react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { apiClient } from '../api/authService';

export const PrescriptionViewScreen = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const appointmentId = route?.params?.appointmentId || 'sample-appointment-id';

  const [prescription, setPrescription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/prescriptions/appointment/${appointmentId}`);
        if (response.data.success) {
          setPrescription(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching prescription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescription();
  }, [appointmentId]);

  const handleGeneratePdf = async () => {
    if (!prescription) return;

    try {
      setPdfGenerating(true);
      const medicinesListHtml = prescription.medicines
        .map(
          (m: any) => `
        <tr style="border-bottom: 1px solid #E2E8F0;">
          <td style="padding: 10px; font-weight: bold; color: #0F172A;">${m.name}</td>
          <td style="padding: 10px; color: #334155;">${m.dosage}</td>
          <td style="padding: 10px; color: #334155;">${m.frequency}</td>
          <td style="padding: 10px; color: #334155;">${m.duration}</td>
        </tr>
      `
        )
        .join('');

      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 24px; color: #1E293B; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0284C7; padding-bottom: 12px; margin-bottom: 20px; }
              .title { font-size: 24px; font-weight: bold; color: #0284C7; }
              .subtitle { font-size: 12px; color: #64748B; margin-top: 4px; }
              .section-title { font-size: 14px; font-weight: bold; color: #0F172A; margin-top: 16px; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th { background-color: #F1F5F9; text-align: left; padding: 10px; font-size: 12px; color: #475569; }
              .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #94A3B8; border-top: 1px solid #E2E8F0; padding-top: 12px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div class="title">DocConnect</div>
                <div class="subtitle">Official Medical E-Prescription</div>
              </div>
              <div style="text-align: right;">
                <div style="font-weight: bold;">Date: ${new Date(prescription.issuedAt).toLocaleDateString()}</div>
                <div style="font-size: 11px; color: #64748B;">Rx ID: #${prescription.id.substring(0, 8)}</div>
              </div>
            </div>

            <div style="background-color: #F0F9FF; border: 1px solid #BAE6FD; padding: 12px; border-radius: 8px; margin-bottom: 16px;">
              <strong style="color: #0369A1;">Diagnosis:</strong> ${prescription.diagnosis}
            </div>

            <div class="section-title">Prescribed Medications</div>
            <table>
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                ${medicinesListHtml}
              </tbody>
            </table>
            
            <div class="footer">
              This digital prescription is generated electronically via DocConnect Platform and is legally valid.
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('PDF Generated', `Saved locally at: ${uri}`);
      }
    } catch (error) {
      console.error('PDF Generation Error:', error);
      Alert.alert('Error', 'Failed to generate PDF document');
    } finally {
      setPdfGenerating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0284C7" />
        <Text className="text-slate-500 text-xs mt-2">Retrieving E-Prescription...</Text>
      </SafeAreaView>
    );
  }

  if (!prescription) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 justify-center items-center px-6 relative">
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          className="absolute top-12 left-6 flex-row items-center bg-white px-3 py-2 rounded-xl border border-slate-200"
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#0F172A" />
          <Text className="text-slate-900 font-bold text-xs ml-1.5">Back</Text>
        </TouchableOpacity>

        <FileText size={48} color="#94A3B8" />
        <Text className="text-slate-700 font-bold text-base mt-3">No Prescription Available</Text>
        <Text className="text-slate-400 text-xs text-center mt-1">The doctor has not issued a digital prescription for this appointment yet.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {/* Top Navigation Bar with Back Button */}
      <View className="px-4 pt-3 pb-1">
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          className="flex-row items-center bg-white px-3 py-2 rounded-xl border border-slate-200 self-start"
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#0F172A" />
          <Text className="text-slate-900 font-bold text-xs ml-1.5">Back</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* Prescription Card Header */}
        <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-4">
          <View className="flex-row items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <View>
              <Text className="text-xs font-bold text-blue-600 uppercase tracking-wider">Official E-Prescription</Text>
              <Text className="text-xs text-slate-400">Issued on {new Date(prescription.issuedAt).toLocaleDateString()}</Text>
            </View>
            <View className="bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex-row items-center">
              <CheckCircle2 size={12} color="#10B981" />
              <Text className="text-[10px] font-bold text-emerald-700 ml-1">Verified</Text>
            </View>
          </View>

          <Text className="text-xs text-slate-400">Prescribing Doctor</Text>
          <Text className="text-base font-bold text-slate-900 mb-3">Dr. {prescription.appointment?.doctor?.name || 'Specialist'}</Text>

          <Text className="text-xs text-slate-400">Diagnosis</Text>
          <Text className="text-sm font-semibold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 mt-1">
            {prescription.diagnosis}
          </Text>
        </View>

        {/* Medicines List */}
        <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-4">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Rx Medicines</Text>
          {(prescription.medicines || []).map((med: any, idx: number) => (
            <View key={idx} className="flex-row items-start mb-3 pb-3 border-b border-slate-100">
              <View className="w-8 h-8 rounded-full bg-blue-50 justify-center items-center mr-3 mt-0.5">
                <Pill size={16} color="#0284C7" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-slate-900">{med.name}</Text>
                <Text className="text-xs text-blue-600 font-medium">{med.dosage} • {med.frequency}</Text>
                <Text className="text-xs text-slate-500 mt-0.5">Duration: {med.duration}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Instructions */}
        {prescription.instructions && (
          <View className="bg-white rounded-2xl p-5 border border-slate-200 mb-6">
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Doctor Advice</Text>
            <Text className="text-xs text-slate-700 leading-relaxed">{prescription.instructions}</Text>
          </View>
        )}

        {/* Download & Share PDF Button */}
        <TouchableOpacity
          disabled={pdfGenerating}
          onPress={generatePDFAndShare}
          className="w-full bg-blue-600 py-4 rounded-xl items-center flex-row justify-center mb-6"
        >
          {pdfGenerating ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Download size={18} color="#FFFFFF" />
              <Text className="text-white font-bold text-base ml-2">Download / Share PDF</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};
