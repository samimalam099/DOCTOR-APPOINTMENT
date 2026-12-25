import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import { Search, X, Star, Award, MapPin, Video, ArrowLeft, Calendar, MessageSquare, Phone } from 'lucide-react-native';
import { apiClient } from '../api/authService';

const SPECIALTIES = [
  'All',
  'Cardiology',
  'Dermatology',
  'Pediatrics',
  'Neurology',
  'Orthopedics',
  'General Physician',
];

interface Doctor {
  id: string;
  specialization: string;
  experienceYears: number;
  consultationFee: number;
  qualification: string;
  hospitalName: string;
  rating: number;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

const FEATURED_DOCTORS_LIST: Doctor[] = [
  {
    id: 'doc-amrita-vgu',
    specialization: 'General Physician',
    experienceYears: 6,
    consultationFee: 600,
    qualification: 'MBBS, MD (Medicine)',
    hospitalName: 'Gargi VGU Medical Center, Jaipur, Rajasthan',
    rating: 4.9,
    user: {
      id: 'user-amrita-vgu',
      name: 'Amrita',
      email: 'dr.amrita@gargi.vgu.ac.in',
    },
  },
  {
    id: 'doc-suraj-nirala',
    specialization: 'Cardiology',
    experienceYears: 12,
    consultationFee: 800,
    qualification: 'MD, DM (Cardiology)',
    hospitalName: 'VGU Heart & Vascular Center, Jagatpura, Jaipur, Rajasthan',
    rating: 4.9,
    user: {
      id: 'user-suraj-nirala',
      name: 'Suraj Nirala',
      email: 'suraj.nirala@cardiology.org',
    },
  },
  {
    id: 'doc-rajesh-sharma',
    specialization: 'General Physician',
    experienceYears: 10,
    consultationFee: 500,
    qualification: 'MBBS, MD (Medicine)',
    hospitalName: 'Apollo Hospital',
    rating: 4.8,
    user: {
      id: 'user-rajesh-sharma',
      name: 'Rajesh Sharma',
      email: 'rajesh.sharma@apollo.com',
    },
  },
  {
    id: 'doc-ananya-rao',
    specialization: 'Dermatology',
    experienceYears: 8,
    consultationFee: 650,
    qualification: 'MBBS, MD (Dermatology)',
    hospitalName: 'Fortis Skin & Laser Center',
    rating: 4.7,
    user: {
      id: 'user-ananya-rao',
      name: 'Ananya Rao',
      email: 'ananya.rao@fortis.com',
    },
  },
  {
    id: 'doc-vikram-malhotra',
    specialization: 'Pediatrics',
    experienceYears: 15,
    consultationFee: 700,
    qualification: 'MBBS, DCH (Pediatrics)',
    hospitalName: 'Rainbow Children Hospital',
    rating: 4.9,
    user: {
      id: 'user-vikram-malhotra',
      name: 'Vikram Malhotra',
      email: 'vikram.malhotra@rainbow.com',
    },
  },
];

export const DoctorSearchScreen = ({ navigation }: { navigation?: any }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [doctors, setDoctors] = useState<Doctor[]>(FEATURED_DOCTORS_LIST);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDoctors = useCallback(async (query: string, specialty: string) => {
    try {
      setLoading(true);
      const params: any = {};
      if (query.trim()) params.search = query.trim();
      if (specialty !== 'All') params.specialization = specialty;

      const response = await apiClient.get('/doctors', { params });
      if (response.data.success && response.data.data && response.data.data.length > 0) {
        setDoctors(response.data.data);
      } else {
        // Fallback filter over FEATURED_DOCTORS_LIST
        const filtered = FEATURED_DOCTORS_LIST.filter((d) => {
          if (specialty !== 'All' && d.specialization.toLowerCase() !== specialty.toLowerCase()) {
            return false;
          }
          if (query.trim()) {
            const q = query.trim().toLowerCase();
            const matchesName = d.user.name.toLowerCase().includes(q);
            const matchesSpec = d.specialization.toLowerCase().includes(q);
            const matchesHosp = d.hospitalName.toLowerCase().includes(q);
            return matchesName || matchesSpec || matchesHosp;
          }
          return true;
        });
        setDoctors(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch doctors:', error);
      // Fallback filter over FEATURED_DOCTORS_LIST
      const filtered = FEATURED_DOCTORS_LIST.filter((d) => {
        if (specialty !== 'All' && d.specialization.toLowerCase() !== specialty.toLowerCase()) {
          return false;
        }
        if (query.trim()) {
          const q = query.trim().toLowerCase();
          const matchesName = d.user.name.toLowerCase().includes(q);
          const matchesSpec = d.specialization.toLowerCase().includes(q);
          const matchesHosp = d.hospitalName.toLowerCase().includes(q);
          return matchesName || matchesSpec || matchesHosp;
        }
        return true;
      });
      setDoctors(filtered);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Debounced Search Effect
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchDoctors(searchQuery, selectedSpecialty);
    }, 400);

    return () => clearTimeout(handler);
  }, [searchQuery, selectedSpecialty, fetchDoctors]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDoctors(searchQuery, selectedSpecialty);
  };

  const getInitials = (name?: string) => {
    if (!name) return 'DR';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const renderDoctorCard = ({ item }: { item: Doctor }) => (
    <View style={styles.card}>
      <View style={styles.cardAvatarColumn}>
        <View style={styles.doctorAvatar}>
          <Text style={styles.doctorAvatarText}>{getInitials(item.user.name)}</Text>
        </View>
        <View style={styles.ratingBadge}>
          <Star size={12} color="#D97706" fill="#F59E0B" />
          <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
        </View>
      </View>

      <View style={styles.cardDetailsColumn}>
        <View>
          <Text style={styles.doctorNameText}>Dr. {item.user.name}</Text>
          <Text style={styles.specialtyText}>{item.specialization} • {item.qualification}</Text>

          <View style={styles.metaRow}>
            <Award size={12} color="#64748B" />
            <Text style={styles.metaText}>{item.experienceYears} years experience</Text>
          </View>

          <View style={styles.metaRow}>
            <MapPin size={12} color="#64748B" />
            <Text style={styles.metaText}>{item.hospitalName}</Text>
          </View>
        </View>

        {/* Consultation Modes (Text, Voice, Video) */}
        <View style={styles.consultTypeRow}>
          <View style={styles.modePillActive}>
            <MessageSquare size={10} color="#0284C7" />
            <Text style={styles.modeTextActive}>Text</Text>
          </View>
          <View style={styles.modePillActive}>
            <Phone size={10} color="#0284C7" />
            <Text style={styles.modeTextActive}>Voice</Text>
          </View>
          <View style={styles.modePillActive}>
            <Video size={10} color="#0284C7" />
            <Text style={styles.modeTextActive}>Video Consult</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.feeLabel}>Consultation Fee</Text>
            <Text style={styles.feeAmount}>₹{item.consultationFee}</Text>
          </View>
          <TouchableOpacity
            style={styles.bookNowBtn}
            onPress={() => navigation?.navigate('BookingScreen', { doctorId: item.id, doctorName: item.user.name, fee: item.consultationFee })}
            activeOpacity={0.8}
          >
            <Calendar size={14} color="#FFFFFF" />
            <Text style={styles.bookNowBtnText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Navigation Bar with Back Button */}
      <View style={styles.navBar}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#0F172A" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.topContainer}>
        <Text style={styles.screenTitle}>Find Your Specialist</Text>
        <Text style={styles.screenSubtitle}>Book top verified doctors near you</Text>

        {/* Search Bar Input */}
        <View style={styles.searchBar}>
          <Search size={18} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by doctor name or condition..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Horizontal Specialty Filters */}
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={SPECIALTIES}
          keyExtractor={(item) => item}
          style={styles.filterList}
          renderItem={({ item }) => {
            const isSelected = selectedSpecialty === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedSpecialty(item)}
                style={[
                  styles.filterPill,
                  isSelected ? styles.filterPillActive : styles.filterPillInactive,
                ]}
                activeOpacity={0.7}
              >
                <Text style={[styles.filterPillText, isSelected ? styles.filterPillTextActive : styles.filterPillTextInactive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Doctor Cards List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0284C7" />
        </View>
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => item.id}
          renderItem={renderDoctorCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0284C7']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No Doctors Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search filters</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  navBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  topContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  screenSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#1E293B',
    padding: 0,
  },
  filterList: {
    marginVertical: 4,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  filterPillInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  filterPillTextInactive: {
    color: '#64748B',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
  },
  cardAvatarColumn: {
    marginRight: 14,
    alignItems: 'center',
  },
  doctorAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#E0F2FE',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorAvatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0369A1',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  cardDetailsColumn: {
    flex: 1,
    justifyContent: 'space-between',
  },
  doctorNameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  specialtyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284C7',
    marginTop: 2,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  metaText: {
    fontSize: 11,
    color: '#64748B',
  },
  consultTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    marginBottom: 4,
  },
  modePillActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  modeTextActive: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0284C7',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  feeLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  feeAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#059669',
  },
  bookNowBtn: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bookNowBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
});
