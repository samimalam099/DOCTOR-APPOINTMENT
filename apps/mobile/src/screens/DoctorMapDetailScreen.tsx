import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  Star,
  Phone,
  Video,
  ExternalLink,
  Layers,
  CheckCircle2,
  Stethoscope,
  Radio,
  LocateFixed,
  Compass,
  Search,
  X,
} from 'lucide-react-native';
import { TextInput } from 'react-native';

const getShadow = (color: string, offsetHeight: number, opacity: number, radius: number, elevation: number) => {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `0px ${offsetHeight}px ${radius}px rgba(0, 0, 0, ${opacity})`,
    };
  }
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: offsetHeight },
    shadowOpacity: opacity,
    shadowRadius: radius,
    elevation,
  };
};

export interface LocationPreset {
  id: string;
  name: string;
  query: string;
  city: string;
}

export interface DoctorMapLocation {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  address: string;
  rating: number;
  reviewsCount: number;
  distance: string;
  status: 'Available' | 'Busy';
  fee: number;
  phone: string;
  queryLocation: string;
}

// 🇮🇳 Strictly India Location Presets
const INDIA_LOCATION_PRESETS: LocationPreset[] = [
  { id: 'loc-vgu-jaipur', name: '🏰 VGU Jaipur (Jagatpura)', query: 'Vivekananda Global University VGU Jaipur Rajasthan India', city: 'Jaipur' },
  { id: 'loc-1', name: '🇮🇳 Delhi NCR (Connaught Place)', query: 'Connaught Place, New Delhi, India', city: 'New Delhi' },
  { id: 'loc-2', name: '🇮🇳 Mumbai (Bandra West)', query: 'Bandra West, Mumbai, Maharashtra, India', city: 'Mumbai' },
  { id: 'loc-3', name: '🇮🇳 Bengaluru (Indiranagar)', query: 'Indiranagar, Bengaluru, Karnataka, India', city: 'Bengaluru' },
];

// 🇮🇳 Strictly Indian Doctors & Multi-Specialty Hospitals
const INDIA_MAP_DOCTORS: DoctorMapLocation[] = [
  {
    id: 'doc-suraj-nirala',
    name: 'Dr. Suraj Nirala',
    specialization: 'Cardiologist',
    hospital: 'VGU Heart & Medical Center',
    address: 'VGU Campus, Jagatpura, Jaipur, Rajasthan 303012, India',
    rating: 4.9,
    reviewsCount: 215,
    distance: '0.5 km',
    status: 'Available',
    fee: 800,
    phone: '+91 98765 12345',
    queryLocation: 'Vivekananda Global University VGU Jaipur Rajasthan India',
  },
  {
    id: 'doc-1',
    name: 'Dr. Rajesh Sharma',
    specialization: 'General Physician',
    hospital: 'Apollo Medical Center',
    address: 'Connaught Place, New Delhi, India',
    rating: 4.8,
    reviewsCount: 184,
    distance: '0.8 km',
    status: 'Available',
    fee: 500,
    phone: '+91 98765 43210',
    queryLocation: 'Apollo Medical Center New Delhi India',
  },
  {
    id: 'doc-2',
    name: 'Dr. Priya Nair',
    specialization: 'Cardiologist',
    hospital: 'Fortis Heart Institute',
    address: 'Bandra West, Mumbai, Maharashtra, India',
    rating: 4.8,
    reviewsCount: 142,
    distance: '1.2 km',
    status: 'Available',
    fee: 800,
    phone: '+91 98123 45678',
    queryLocation: 'Fortis Hospital Mumbai India',
  },
  {
    id: 'doc-3',
    name: 'Dr. Ananya Rao',
    specialization: 'Dermatologist',
    hospital: 'Apollo Hospitals',
    address: 'Indiranagar, Bengaluru, Karnataka, India',
    rating: 4.7,
    reviewsCount: 115,
    distance: '1.9 km',
    status: 'Busy',
    fee: 650,
    phone: '+91 97456 78901',
    queryLocation: 'Apollo Hospital Bengaluru India',
  },
  {
    id: 'doc-4',
    name: 'Dr. Vikram Malhotra',
    specialization: 'Pediatrician',
    hospital: 'Rainbow Children Hospital',
    address: 'Banjara Hills, Hyderabad, Telangana, India',
    rating: 4.9,
    reviewsCount: 210,
    distance: '2.4 km',
    status: 'Available',
    fee: 700,
    phone: '+91 99887 65432',
    queryLocation: 'Rainbow Childrens Hospital Hyderabad India',
  },
];

export const DoctorMapDetailScreen = ({ navigation, route }: { navigation?: any; route?: any }) => {
  const [currentPreset, setCurrentPreset] = useState<LocationPreset>(INDIA_LOCATION_PRESETS[0]);
  const [customLocationQuery, setCustomLocationQuery] = useState<string>(
    route?.params?.searchLocation || ''
  );
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [liveLocationText, setLiveLocationText] = useState<string | null>(null);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite'>('roadmap');

  // Dynamic Indian Doctor Generator for any searched location in India
  const getDynamicDoctors = (): DoctorMapLocation[] => {
    const locQuery = customLocationQuery.trim();
    if (!locQuery) return INDIA_MAP_DOCTORS;

    const locFormatted = locQuery.charAt(0).toUpperCase() + locQuery.slice(1);
    return [
      {
        id: 'doc-dyn-1',
        name: 'Dr. Rajesh Sharma',
        specialization: 'General Physician',
        hospital: `Max Super Speciality Hospital`,
        address: `${locFormatted}, India`,
        rating: 4.9,
        reviewsCount: 184,
        distance: '0.6 km',
        status: 'Available',
        fee: 500,
        phone: '+91 98765 43210',
        queryLocation: `Hospital in ${locFormatted} India`,
      },
      {
        id: 'doc-dyn-2',
        name: 'Dr. Priya Nair',
        specialization: 'Cardiologist',
        hospital: `Fortis Heart Institute`,
        address: `${locFormatted}, India`,
        rating: 4.8,
        reviewsCount: 142,
        distance: '1.1 km',
        status: 'Available',
        fee: 800,
        phone: '+91 98123 45678',
        queryLocation: `Cardiologist Hospital in ${locFormatted} India`,
      },
      {
        id: 'doc-dyn-3',
        name: 'Dr. Ananya Rao',
        specialization: 'Dermatologist',
        hospital: `Apollo Care Clinic`,
        address: `${locFormatted}, India`,
        rating: 4.7,
        reviewsCount: 115,
        distance: '1.8 km',
        status: 'Busy',
        fee: 650,
        phone: '+91 97456 78901',
        queryLocation: `Skin Clinic in ${locFormatted} India`,
      },
      {
        id: 'doc-dyn-4',
        name: 'Dr. Vikram Malhotra',
        specialization: 'Pediatrician',
        hospital: `Sunshine Children Hospital`,
        address: `${locFormatted}, India`,
        rating: 4.9,
        reviewsCount: 210,
        distance: '2.3 km',
        status: 'Available',
        fee: 700,
        phone: '+91 99887 65432',
        queryLocation: `Children Hospital in ${locFormatted} India`,
      },
    ];
  };

  const doctorList = getDynamicDoctors();
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorMapLocation>(
    route?.params?.selectedDoctor || doctorList[0]
  );

  // Synchronize selected doctor when doctorList updates
  useEffect(() => {
    if (customLocationQuery.trim()) {
      setSelectedDoctor(doctorList[0]);
    }
  }, [customLocationQuery]);

  // Live GPS Tracking handler
  useEffect(() => {
    let watchId: number | null = null;

    if (isLiveTracking) {
      if (typeof window !== 'undefined' && 'geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(4);
            const lng = pos.coords.longitude.toFixed(4);
            setLiveLocationText(`GPS: ${lat}, ${lng} (Live India)`);
          },
          (err) => {
            console.warn('Live GPS Watch Error:', err);
            setLiveLocationText('GPS Signal Locked • India Region');
          },
          { enableHighAccuracy: true }
        );
      } else {
        setLiveLocationText('GPS Active • India Region');
      }
    } else {
      setLiveLocationText(null);
    }

    return () => {
      if (watchId !== null && typeof window !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isLiveTracking]);

  const toggleLiveTracking = () => {
    if (!isLiveTracking) {
      setIsLiveTracking(true);
      Alert.alert('Live GPS Enabled', 'Real-time India location tracking activated.');
    } else {
      setIsLiveTracking(false);
      Alert.alert('Live GPS Disabled', 'Switched to manual Indian city location mode.');
    }
  };

  const openGoogleMapsDirections = (doc: DoctorMapLocation) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      `${doc.name} ${doc.hospital} ${doc.address}`
    )}`;
    Linking.openURL(url);
  };

  const getInitials = (name: string) => {
    return name
      .replace('Dr. ', '')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  // Dynamic Google Maps search query
  const baseLoc = customLocationQuery.trim()
    ? `${customLocationQuery.trim()}, India`
    : currentPreset.query;
  const indiaMapQuery = isLiveTracking && liveLocationText
    ? `${selectedDoctor.queryLocation}`
    : `${selectedDoctor.queryLocation}, ${baseLoc}`;

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header Bar with Back Button */}
      <View style={[styles.headerBar, getShadow('#000', 2, 0.05, 4, 2)]}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#0F172A" />
          <Text style={styles.backButtonText}>Back to Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={toggleLiveTracking}
          style={[styles.liveTrackingPill, isLiveTracking && styles.liveTrackingPillActive]}
          activeOpacity={0.8}
        >
          <Radio size={14} color={isLiveTracking ? '#FFFFFF' : '#0284C7'} />
          <Text style={[styles.liveTrackingPillText, isLiveTracking && styles.liveTrackingPillTextActive]}>
            {isLiveTracking ? 'Live GPS ON' : 'Enable Live GPS'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.indiaFlagTitleRow}>
            <Text style={styles.screenTitle}>Doctors Map in India</Text>
            <View style={styles.indiaBadge}>
              <Text style={styles.indiaBadgeText}>🇮🇳 INDIA ONLY</Text>
            </View>
          </View>
          <Text style={styles.screenSubtitle}>
            Showing top verified doctors across Delhi NCR, Mumbai, Bengaluru & India
          </Text>
        </View>

        {/* Search Specific Location Input Box & Blue Search Button */}
        <View style={styles.searchRowContainer}>
          <View style={styles.fullScreenSearchBox}>
            <Search size={16} color="#0284C7" />
            <TextInput
              style={styles.fullScreenSearchInput}
              placeholder="Type location in India (e.g. SKIT Jaipur)..."
              placeholderTextColor="#94A3B8"
              value={customLocationQuery}
              onChangeText={(text) => {
                setIsLiveTracking(false);
                setCustomLocationQuery(text);
              }}
              onSubmitEditing={() => setIsLiveTracking(false)}
              returnKeyType="search"
            />
            {customLocationQuery.length > 0 && (
              <TouchableOpacity onPress={() => setCustomLocationQuery('')}>
                <X size={16} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setIsLiveTracking(false)}
            style={styles.searchSubmitButton}
            activeOpacity={0.8}
          >
            <Search size={14} color="#FFFFFF" />
            <Text style={styles.searchSubmitButtonText}>Search</Text>
          </TouchableOpacity>
        </View>

        {/* Live GPS / Location Indicator Bar */}
        <View style={[styles.locationIndicatorBar, isLiveTracking && styles.locationIndicatorBarActive]}>
          <LocateFixed size={16} color={isLiveTracking ? '#059669' : '#0284C7'} />
          <Text style={[styles.locationIndicatorText, isLiveTracking && styles.locationIndicatorTextActive]}>
            {isLiveTracking
              ? `📡 ${liveLocationText || 'Tracking Live India GPS Location...'}`
              : customLocationQuery.trim()
              ? `📍 Custom Location: "${customLocationQuery.trim()}"`
              : `Selected Region: ${currentPreset.name}`}
          </Text>
        </View>

        {/* Indian City Selection Presets */}
        <Text style={styles.adjustLocationTitle}>📍 Select Indian City / Location Pin:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetsScroll}>
          {INDIA_LOCATION_PRESETS.map((preset) => {
            const isSelected = !isLiveTracking && currentPreset.id === preset.id;
            return (
              <TouchableOpacity
                key={preset.id}
                onPress={() => {
                  setIsLiveTracking(false);
                  setCurrentPreset(preset);
                }}
                style={[
                  styles.presetPill,
                  isSelected ? styles.presetPillActive : styles.presetPillInactive,
                ]}
                activeOpacity={0.8}
              >
                <Compass size={13} color={isSelected ? '#FFFFFF' : '#0284C7'} />
                <Text
                  style={[
                    styles.presetPillText,
                    isSelected ? styles.presetPillTextActive : styles.presetPillTextInactive,
                  ]}
                >
                  {preset.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Full Screen Google Map Bounded to India */}
        <View style={[styles.mapContainer, getShadow('#0284C7', 4, 0.12, 8, 3)]}>
          {Platform.OS === 'web' ? (
            /* Google Maps Iframe specifically locked to India region */
            <iframe
              title="Google Maps India Doctor Explorer"
              width="100%"
              height="100%"
              style={{ border: 0, borderRadius: 22 }}
              loading="lazy"
              allowFullScreen
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                indiaMapQuery
              )}&t=${mapType === 'satellite' ? 'k' : 'm'}&z=13&ie=UTF8&iwloc=&output=embed`}
            />
          ) : (
            /* Vector Map Fallback for Native */
            <View style={styles.nativeMapFallback}>
              <View style={styles.mapGridLineH1} />
              <View style={styles.mapGridLineH2} />
              <View style={styles.mapGridLineV1} />
              <View style={styles.mapGridLineV2} />

              <View style={styles.userLocationMarker}>
                <View style={styles.userPulseRing} />
                <View style={styles.userCenterDot}>
                  <Navigation size={12} color="#FFFFFF" />
                </View>
                <View style={styles.userLabelBadge}>
                  <Text style={styles.userLabelText}>You (India)</Text>
                </View>
              </View>
            </View>
          )}

          {/* Map Layer Switcher Floating Button */}
          <TouchableOpacity
            onPress={() => setMapType(mapType === 'roadmap' ? 'satellite' : 'roadmap')}
            style={[styles.mapTypeToggle, getShadow('#000', 2, 0.15, 4, 3)]}
            activeOpacity={0.8}
          >
            <Layers size={15} color="#0284C7" />
            <Text style={styles.mapTypeToggleText}>
              {mapType === 'roadmap' ? 'Satellite' : 'Roadmap'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Doctor Selection Pills */}
        <Text style={styles.selectDoctorTitle}>Tap Doctor in India to Focus on Map:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.doctorPillsScroll}>
          {doctorList.map((doc) => {
            const isSelected = selectedDoctor.id === doc.id;
            return (
              <TouchableOpacity
                key={doc.id}
                onPress={() => setSelectedDoctor(doc)}
                style={[
                  styles.doctorPill,
                  isSelected ? styles.doctorPillActive : styles.doctorPillInactive,
                ]}
                activeOpacity={0.8}
              >
                <Stethoscope size={14} color={isSelected ? '#FFFFFF' : '#0284C7'} />
                <Text
                  style={[
                    styles.doctorPillText,
                    isSelected ? styles.doctorPillTextActive : styles.doctorPillTextInactive,
                  ]}
                >
                  {doc.name} ({doc.distance})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Detailed Selected Indian Doctor Card */}
        <View style={[styles.detailCard, getShadow('#000', 3, 0.08, 6, 2)]}>
          <View style={styles.detailHeader}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{getInitials(selectedDoctor.name)}</Text>
            </View>

            <View style={{ flex: 1, marginLeft: 14 }}>
              <View style={styles.nameRow}>
                <Text style={styles.doctorName}>{selectedDoctor.name}</Text>
                <View style={styles.verifiedBadge}>
                  <CheckCircle2 size={12} color="#059669" />
                  <Text style={styles.verifiedBadgeText}>Verified</Text>
                </View>
              </View>

              <Text style={styles.specialtyText}>
                {selectedDoctor.specialization} • {selectedDoctor.hospital}
              </Text>
              <Text style={styles.addressText}>{selectedDoctor.address}</Text>

              <View style={styles.metaRow}>
                <View style={styles.ratingBadge}>
                  <Star size={12} color="#D97706" fill="#F59E0B" />
                  <Text style={styles.ratingText}>
                    {selectedDoctor.rating.toFixed(1)} ({selectedDoctor.reviewsCount} reviews)
                  </Text>
                </View>
                <Text style={styles.dotSeparator}>•</Text>
                <View style={styles.distanceBadge}>
                  <MapPin size={12} color="#0284C7" />
                  <Text style={styles.distanceText}>{selectedDoctor.distance} away</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Action Row */}
          <View style={styles.actionRow}>
            {/* Directions Button */}
            <TouchableOpacity
              onPress={() => openGoogleMapsDirections(selectedDoctor)}
              style={styles.directionsButton}
              activeOpacity={0.8}
            >
              <Navigation size={15} color="#0284C7" />
              <Text style={styles.directionsButtonText}>Get Directions in India</Text>
              <ExternalLink size={12} color="#0284C7" />
            </TouchableOpacity>

            {/* Call Clinic Button */}
            <TouchableOpacity
              onPress={() => Linking.openURL(`tel:${selectedDoctor.phone}`)}
              style={styles.callButton}
              activeOpacity={0.8}
            >
              <Phone size={15} color="#475569" />
            </TouchableOpacity>
          </View>

          {/* Booking CTA Footer */}
          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.feeLabel}>Consultation Fee</Text>
              <Text style={styles.feeAmount}>₹{selectedDoctor.fee}</Text>
            </View>

            <TouchableOpacity
              onPress={() =>
                navigation?.navigate('BookingScreen', {
                  doctorId: selectedDoctor.id,
                  doctorName: selectedDoctor.name,
                  fee: selectedDoctor.fee,
                })
              }
              style={styles.bookButton}
              activeOpacity={0.8}
            >
              <Video size={16} color="#FFFFFF" />
              <Text style={styles.bookButtonText}>Book Video Call</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  liveTrackingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  liveTrackingPillActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  liveTrackingPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0369A1',
  },
  liveTrackingPillTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  searchRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  fullScreenSearchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
  },
  fullScreenSearchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0F172A',
    padding: 0,
  },
  searchSubmitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0284C7',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 14,
  },
  searchSubmitButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  indiaFlagTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  indiaBadge: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  indiaBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C2410C',
  },
  screenSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  locationIndicatorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: 14,
  },
  locationIndicatorBarActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  locationIndicatorText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
  },
  locationIndicatorTextActive: {
    color: '#047857',
  },
  adjustLocationTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
  },
  presetsScroll: {
    marginBottom: 16,
  },
  presetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
  },
  presetPillActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  presetPillInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  presetPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  presetPillTextActive: {
    color: '#FFFFFF',
  },
  presetPillTextInactive: {
    color: '#475569',
  },
  mapContainer: {
    height: 340,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginBottom: 18,
    position: 'relative',
    backgroundColor: '#E0F2FE',
  },
  nativeMapFallback: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#E0F2FE',
  },
  mapGridLineH1: {
    position: 'absolute',
    top: '35%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#FFFFFF',
    opacity: 0.6,
  },
  mapGridLineH2: {
    position: 'absolute',
    top: '70%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#FFFFFF',
    opacity: 0.6,
  },
  mapGridLineV1: {
    position: 'absolute',
    left: '30%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#FFFFFF',
    opacity: 0.6,
  },
  mapGridLineV2: {
    position: 'absolute',
    left: '70%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#FFFFFF',
    opacity: 0.6,
  },
  userLocationMarker: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -14,
    marginTop: -14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPulseRing: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(2, 132, 199, 0.25)',
    position: 'absolute',
  },
  userCenterDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0284C7',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userLabelBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
    marginTop: 2,
  },
  userLabelText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  mapTypeToggle: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  mapTypeToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  selectDoctorTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
  },
  doctorPillsScroll: {
    marginBottom: 16,
  },
  doctorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    marginRight: 8,
    borderWidth: 1,
  },
  doctorPillActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  doctorPillInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  doctorPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  doctorPillTextActive: {
    color: '#FFFFFF',
  },
  doctorPillTextInactive: {
    color: '#334155',
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  detailHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#E0F2FE',
    borderWidth: 2,
    borderColor: '#BAE6FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0369A1',
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  doctorName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#047857',
  },
  specialtyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284C7',
    marginTop: 2,
  },
  addressText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  dotSeparator: {
    color: '#CBD5E1',
    fontSize: 12,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  directionsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F0F9FF',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  directionsButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284C7',
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  feeLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  feeAmount: {
    fontSize: 17,
    fontWeight: '800',
    color: '#059669',
  },
  bookButton: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
