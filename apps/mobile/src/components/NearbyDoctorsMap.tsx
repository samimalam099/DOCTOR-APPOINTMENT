import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { MapPin, Star, ChevronDown, UserCheck } from 'lucide-react-native';

export interface NearbyDoctor {
  id: string;
  name: string;
  specialization: string;
  experience: string;
  degree: string;
  rating: number;
  reviewsCount: number;
  distance: string;
  hospital: string;
  fee: number;
  avatarBg: string;
  initials: string;
}

const SAMPLE_DOCTORS_CAROUSEL: NearbyDoctor[] = [
  {
    id: 'doc-amrita',
    name: 'Dr. Amrita',
    specialization: 'General Physician',
    experience: '6+ Yrs Exp',
    degree: 'MBBS, MD',
    rating: 4.9,
    reviewsCount: 245,
    distance: '0.4 km',
    hospital: 'Gargi VGU Medical Center, Jaipur',
    fee: 600,
    avatarBg: '#EC4899',
    initials: 'DA',
  },
  {
    id: 'doc-rahul',
    name: 'Dr. Rahul Sharma',
    specialization: 'General Physician',
    experience: '5+ Yrs Exp',
    degree: 'MBBS',
    rating: 4.8,
    reviewsCount: 230,
    distance: '0.5 km',
    hospital: 'Apollo Medical Center',
    fee: 500,
    avatarBg: '#0284C7',
    initials: 'RS',
  },
  {
    id: 'doc-neha',
    name: 'Dr. Neha Verma',
    specialization: 'Pediatrician',
    experience: '7+ Yrs Exp',
    degree: 'MBBS, DCH',
    rating: 4.9,
    reviewsCount: 185,
    distance: '1.2 km',
    hospital: 'Rainbow Children Hospital',
    fee: 700,
    avatarBg: '#0D9488',
    initials: 'NV',
  },
  {
    id: 'doc-amit',
    name: 'Dr. Amit Malik',
    specialization: 'Dermatologist',
    experience: '6+ Yrs Exp',
    degree: 'MD',
    rating: 4.7,
    reviewsCount: 120,
    distance: '1.8 km',
    hospital: 'Fortis Skin Clinic',
    fee: 800,
    avatarBg: '#2563EB',
    initials: 'AM',
  },
  {
    id: 'doc-suraj-nirala',
    name: 'Dr. Suraj Nirala',
    specialization: 'Cardiologist',
    experience: '8+ Yrs Exp',
    degree: 'MD, DM',
    rating: 4.9,
    reviewsCount: 310,
    distance: '0.5 km',
    hospital: 'VGU Heart Center, Jaipur',
    fee: 800,
    avatarBg: '#7C3AED',
    initials: 'SN',
  },
];

export const NearbyDoctorsMap = ({ navigation }: { navigation?: any }) => {
  const [activeFilter, setActiveFilter] = useState<string>('All Nearby');

  const categories = [
    'All Nearby',
    'General Physician',
    'Pediatrician',
    'Dermatologist',
    'Cardiologist',
  ];

  const filteredDoctors = SAMPLE_DOCTORS_CAROUSEL.filter((d) => {
    if (activeFilter === 'All Nearby') return true;
    return d.specialization === activeFilter;
  });

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleBadgeRow}>
          <MapPin size={18} color="#2563EB" />
          <Text style={styles.sectionTitle}>Nearby Doctors on Map</Text>
        </View>

        <TouchableOpacity onPress={() => navigation?.navigate('DoctorSearchScreen')}>
          <Text style={styles.viewAllText}>View all</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Tabs (Horizontal Scrollable Pill Bar) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScrollContainer}
      >
        {categories.map((cat) => {
          const isActive = activeFilter === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => setActiveFilter(cat)}
              style={[styles.filterPill, isActive && styles.filterPillActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterPillText, isActive && styles.filterPillTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity style={styles.filterPill} activeOpacity={0.8}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Text style={styles.filterPillText}>More</Text>
            <ChevronDown size={14} color="#64748B" />
          </View>
        </TouchableOpacity>
      </ScrollView>

      {/* Doctor Cards Horizontal Carousel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cardsScrollContainer}
      >
        {filteredDoctors.map((doc) => (
          <View key={doc.id} style={styles.doctorCard}>
            <View style={styles.doctorCardHeader}>
              <View style={[styles.doctorAvatarBox, { backgroundColor: doc.avatarBg }]}>
                <Text style={styles.doctorAvatarText}>{doc.initials}</Text>
                <View style={styles.onlineDotIndicator} />
              </View>

              <View style={styles.doctorInfoCol}>
                <Text style={styles.doctorNameText}>{doc.name}</Text>
                <Text style={styles.doctorSpecText}>{doc.specialization}</Text>
                <Text style={styles.doctorExpText}>
                  {doc.experience} • {doc.degree}
                </Text>
                <View style={styles.ratingRow}>
                  <Star size={12} color="#EAB308" fill="#EAB308" />
                  <Text style={styles.ratingText}>{doc.rating}</Text>
                  <Text style={styles.reviewsText}>({doc.reviewsCount})</Text>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.distanceText}>{doc.distance}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              onPress={() =>
                navigation?.navigate('DoctorMapDetailScreen', {
                  selectedDoctor: doc,
                })
              }
              style={styles.bookNowButton}
              activeOpacity={0.85}
            >
              <Text style={styles.bookNowButtonText}>Book Now</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2563EB',
  },
  filterScrollContainer: {
    gap: 8,
    paddingBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  cardsScrollContainer: {
    gap: 12,
    paddingRight: 10,
  },
  doctorCard: {
    width: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  doctorCardHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  doctorAvatarBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  doctorAvatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  onlineDotIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  doctorInfoCol: {
    flex: 1,
  },
  doctorNameText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  doctorSpecText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
    marginTop: 1,
  },
  doctorExpText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0F172A',
  },
  reviewsText: {
    fontSize: 9,
    color: '#64748B',
  },
  bulletDot: {
    fontSize: 9,
    color: '#CBD5E1',
  },
  distanceText: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
  },
  bookNowButton: {
    backgroundColor: '#EFF6FF',
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  bookNowButtonText: {
    color: '#2563EB',
    fontWeight: '800',
    fontSize: 12,
  },
});
