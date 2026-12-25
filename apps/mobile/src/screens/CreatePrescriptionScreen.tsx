import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Plus, Trash2, FileText, CheckCircle2, ArrowLeft } from 'lucide-react-native';
import { apiClient } from '../api/authService';

interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export const CreatePrescriptionScreen = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const appointmentId = route?.params?.appointmentId || 'sample-appointment-id';
  const patientName = route?.params?.patientName || 'John Doe';

  const [diagnosis, setDiagnosis] = useState('');
  const [instructions, setInstructions] = useState('');
  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: '', dosage: '500mg', frequency: 'Twice daily after meals', duration: '5 days' },
  ]);
  const [submitting, setSubmitting] = useState(false);

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '500mg', frequency: 'Once daily', duration: '5 days' }]);
  };

  const removeMedicineRow = (index: number) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const updateMedicine = (index: number, field: keyof Medicine, value: string) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSubmitPrescription = async () => {
    if (!diagnosis.trim()) {
      Alert.alert('Validation Error', 'Please enter a diagnosis');
      return;
    }

    const invalidMed = medicines.find((m) => !m.name.trim());
    if (invalidMed) {
      Alert.alert('Validation Error', 'Please fill in all medicine names');
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiClient.post('/prescriptions', {
        appointmentId,
        diagnosis: diagnosis.trim(),
        instructions: instructions.trim(),
        medicines,
      });

      if (response.data.success) {
        Alert.alert('Success', 'E-Prescription issued and appointment completed!', [
          { text: 'OK', onPress: () => navigation?.goBack() },
        ]);
      }
    } catch (error: any) {
      console.error('Prescription Error:', error);
      Alert.alert('Issue Failed', error.response?.data?.message || 'Could not issue prescription');
    } finally {
      setSubmitting(false);
    }
  };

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
        {/* Header */}
        <View className="bg-blue-900 rounded-2xl p-5 mb-5">
          <Text className="text-blue-200 text-xs font-semibold uppercase tracking-wider">Issue Digital E-Prescription</Text>
          <Text className="text-white text-xl font-bold mt-1">Patient: {patientName}</Text>
        </View>

        {/* Diagnosis Input */}
        <View className="bg-white rounded-2xl p-4 border border-slate-200 mb-4">
          <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Diagnosis & Complaints</Text>
          <TextInput
            className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800"
            placeholder="e.g. Acute Upper Respiratory Tract Infection, Fever"
            value={diagnosis}
            onChangeText={setDiagnosis}
          />
        </View>

        {/* Medicines Section */}
        <View className="bg-white rounded-2xl p-4 border border-slate-200 mb-4">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider">Prescribed Medications</Text>
            <TouchableOpacity
              onPress={addMedicineRow}
              className="bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg flex-row items-center"
            >
              <Plus size={14} color="#0284C7" />
              <Text className="text-xs font-semibold text-blue-700 ml-1">Add Drug</Text>
            </TouchableOpacity>
          </View>

          {medicines.map((med, index) => (
            <View key={index} className="p-3 bg-slate-50 rounded-xl mb-3 border border-slate-200 relative">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-xs font-bold text-slate-500">Medicine #{index + 1}</Text>
                {medicines.length > 1 && (
                  <TouchableOpacity onPress={() => removeMedicineRow(index)}>
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                className="bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-800 mb-2 font-medium"
                placeholder="Medicine Name (e.g. Amoxicillin)"
                value={med.name}
                onChangeText={(val) => updateMedicine(index, 'name', val)}
              />
              <View className="flex-row justify-between">
                <TextInput
                  className="bg-white border border-slate-200 rounded-lg p-2 text-[11px] text-slate-800 w-[30%]"
                  placeholder="Dosage (500mg)"
                  value={med.dosage}
                  onChangeText={(val) => updateMedicine(index, 'dosage', val)}
                />
                <TextInput
                  className="bg-white border border-slate-200 rounded-lg p-2 text-[11px] text-slate-800 w-[36%]"
                  placeholder="Frequency (2x daily)"
                  value={med.frequency}
                  onChangeText={(val) => updateMedicine(index, 'frequency', val)}
                />
                <TextInput
                  className="bg-white border border-slate-200 rounded-lg p-2 text-[11px] text-slate-800 w-[28%]"
                  placeholder="Duration (5 days)"
                  value={med.duration}
                  onChangeText={(val) => updateMedicine(index, 'duration', val)}
                />
              </View>
            </View>
          ))}
        </View>

        {/* Additional Advice / Special Instructions */}
        <View className="bg-white rounded-2xl p-4 border border-slate-200 mb-6">
          <Text className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Doctor Advice & Dietary Guidelines</Text>
          <TextInput
            className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 h-20 text-top"
            multiline
            placeholder="e.g. Drink plenty of warm water, avoid cold beverages, rest for 3 days."
            value={instructions}
            onChangeText={setInstructions}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          disabled={submitting}
          onPress={handleSubmitPrescription}
          className="w-full bg-blue-600 py-4 rounded-xl items-center flex-row justify-center mb-8"
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <CheckCircle2 size={18} color="#FFFFFF" />
              <Text className="text-white font-bold text-base ml-2">Issue & Send E-Prescription</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};
