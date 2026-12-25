import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Image,
} from 'react-native';
import {
  Menu,
  Bell,
  Search,
  FileText,
  Activity,
  Calendar,
  FolderCheck,
  Grid,
  ShieldCheck,
  Headphones,
  Lock,
  ArrowRight,
  Leaf,
  Tag,
  MessageSquare,
  PhoneCall,
  Home,
  User,
  Star,
  CheckCircle,
} from 'lucide-react-native';
import { apiClient, authService } from '../api/authService';
import { NearbyDoctorsMap } from '../components/NearbyDoctorsMap';

export const PatientDashboardScreen = ({ navigation }: { navigation?: any }) => {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'Home' | 'Search' | 'Book' | 'Messages' | 'Profile'>('Home');

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const u = await authService.getCurrentUser();
        setUser(u);
      } catch (err) {
        console.error('Error loading patient dashboard:', err);
      }
    };

    loadUserData();
  }, []);

  const getInitials = (name?: string) => {
    if (!name) return 'PT';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Header Row matching 4th.jpeg */}
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.menuIconButton} activeOpacity={0.7}>
            <Menu size={22} color="#0F172A" />
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.welcomeLabel}>Welcome back, 👋</Text>
            <Text style={styles.userName}>{user?.name || 'Patient'}</Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.bellIconButton} activeOpacity={0.8}>
              <Bell size={20} color="#475569" />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>3</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
            </View>
          </View>
        </View>

        {/* Hero Banner Card: Find the Right Specialist Doctor */}
        <View style={styles.heroCard}>
          <View style={styles.heroMainRow}>
            {/* Left Content */}
            <View style={styles.heroLeftCol}>
              <Text style={styles.heroTitle}>Find the Right Specialist Doctor</Text>
              <Text style={styles.heroSubtitle}>
                Book online video consultation in just 2 minutes
              </Text>

              <TouchableOpacity
                onPress={() => navigation?.navigate('DoctorSearchScreen')}
                style={styles.heroCtaButton}
                activeOpacity={0.85}
              >
                <Text style={styles.heroCtaText}>Book Consultation</Text>
                <View style={styles.heroArrowCircle}>
                  <ArrowRight size={12} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Right Graphic: Female Doctor Photo + Rating Badge */}
            <View style={styles.heroRightGraphicBox}>
              <Image
                source={require('../../assets/doctor_banner.jpg')}
                style={styles.heroDoctorImage}
                resizeMode="cover"
              />
              <View style={styles.floatingRatingBadge}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <Star size={11} color="#EAB308" fill="#EAB308" />
                  <Text style={styles.ratingBadgeValue}>4.8</Text>
                </View>
                <Text style={styles.ratingBadgeLabel}>Patient Rating</Text>
              </View>
            </View>
          </View>

          {/* Bottom Feature Strip (3 Pills stacked horizontally) */}
          <View style={styles.heroFeatureStrip}>
            <View style={styles.featurePillItem}>
              <ShieldCheck size={12} color="#DBEAFE" />
              <Text style={styles.featurePillText}>Verified Doctors</Text>
            </View>

            <View style={styles.featurePillItem}>
              <Headphones size={12} color="#DBEAFE" />
              <Text style={styles.featurePillText}>24/7 Support</Text>
            </View>

            <View style={styles.featurePillItem}>
              <Lock size={12} color="#DBEAFE" />
              <Text style={styles.featurePillText}>Secure & Private</Text>
            </View>
          </View>
        </View>

        {/* Quick Action Grid (6 Items Row) matching 4th.jpeg */}
        <View style={styles.quickGridRow}>
          <TouchableOpacity
            onPress={() => navigation?.navigate('DoctorSearchScreen')}
            style={styles.quickCardItem}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconCircle}>
              <Search size={20} color="#2563EB" />
            </View>
            <Text style={styles.quickCardLabel}>Find Doctor</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation?.navigate('PrescriptionViewScreen')}
            style={styles.quickCardItem}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconCircle}>
              <FileText size={20} color="#2563EB" />
            </View>
            <Text style={styles.quickCardLabel}>Prescriptions</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickCardItem} activeOpacity={0.8}>
            <View style={styles.quickIconCircle}>
              <Activity size={20} color="#2563EB" />
            </View>
            <Text style={styles.quickCardLabel}>Medical History</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation?.navigate('BookingScreen')}
            style={styles.quickCardItem}
            activeOpacity={0.8}
          >
            <View style={styles.quickIconCircle}>
              <Calendar size={20} color="#2563EB" />
            </View>
            <Text style={styles.quickCardLabel}>Appointments</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickCardItem} activeOpacity={0.8}>
            <View style={styles.quickIconCircle}>
              <FolderCheck size={20} color="#2563EB" />
            </View>
            <Text style={styles.quickCardLabel}>Health Records</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickCardItem} activeOpacity={0.8}>
            <View style={styles.quickIconCircle}>
              <Grid size={20} color="#2563EB" />
            </View>
            <Text style={styles.quickCardLabel}>More</Text>
          </TouchableOpacity>
        </View>

        {/* Dual Tip & Offer Cards Row (Side-by-Side Cards) */}
        <View style={styles.dualCardsRow}>
          {/* Left Card: Health Tip */}
          <View style={styles.healthTipCard}>
            <View style={styles.tipHeaderRow}>
              <Leaf size={14} color="#16A34A" />
              <Text style={styles.tipHeaderTitle}>Health Tip</Text>
            </View>
            <Text style={styles.tipSubtitle}>
              Drink plenty of water and stay hydrated throughout the day.
            </Text>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}>
              <Text style={styles.knowMoreText}>Know More</Text>
              <ArrowRight size={11} color="#16A34A" />
            </TouchableOpacity>
          </View>

          {/* Right Card: Save More */}
          <View style={styles.saveMoreCard}>
            <View style={styles.tipHeaderRow}>
              <Tag size={14} color="#0891B2" />
              <Text style={styles.saveHeaderTitle}>Save More</Text>
            </View>
            <Text style={styles.tipSubtitle}>
              Get up to 20% off on first consultation
            </Text>
            <TouchableOpacity style={styles.viewOffersBtn} activeOpacity={0.85}>
              <Text style={styles.viewOffersBtnText}>View Offers</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Nearby Doctors on Map Section */}
        <NearbyDoctorsMap navigation={navigation} />

        {/* Support & Helpline Cards Row (2 Cards) */}
        <View style={styles.dualCardsRow}>
          {/* Care Assistant */}
          <View style={styles.supportCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <View style={[styles.supportIconCircle, { backgroundColor: '#2563EB' }]}>
                <MessageSquare size={18} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.supportTitle}>Talk to our Care Assistant</Text>
                <Text style={styles.supportSub}>Need help? Chat with us</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.chatNowPillBtn} activeOpacity={0.85}>
              <Text style={styles.chatNowPillText}>Chat Now</Text>
              <View style={styles.greenOnlineDot} />
            </TouchableOpacity>
          </View>

          {/* Helpline Card */}
          <View style={styles.supportCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <View style={[styles.supportIconCircle, { backgroundColor: '#3B82F6' }]}>
                <PhoneCall size={18} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.supportTitle}>24/7 Helpline</Text>
                <Text style={styles.helplineNumberText}>+91 98765 43210</Text>
              </View>
            </View>
            <Text style={styles.helplineSubText}>We are here to help you anytime</Text>
          </View>
        </View>
      </ScrollView>

      {/* Fixed Bottom Navigation Bar with Center Floating Book Button */}
      <View style={styles.bottomNavBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('Home')}
          style={styles.navTabItem}
          activeOpacity={0.8}
        >
          <Home size={22} color={activeTab === 'Home' ? '#2563EB' : '#94A3B8'} />
          <Text style={[styles.navTabLabel, activeTab === 'Home' && styles.navTabLabelActive]}>Home</Text>
          {activeTab === 'Home' && <View style={styles.activeTabIndicator} />}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setActiveTab('Search');
            navigation?.navigate('DoctorSearchScreen');
          }}
          style={styles.navTabItem}
          activeOpacity={0.8}
        >
          <Search size={22} color={activeTab === 'Search' ? '#2563EB' : '#94A3B8'} />
          <Text style={[styles.navTabLabel, activeTab === 'Search' && styles.navTabLabelActive]}>Search</Text>
        </TouchableOpacity>

        {/* Center Floating Raised Book Button */}
        <TouchableOpacity
          onPress={() => {
            setActiveTab('Book');
            navigation?.navigate('BookingScreen');
          }}
          style={styles.centerFloatingBookButton}
          activeOpacity={0.9}
        >
          <Calendar size={22} color="#FFFFFF" />
          <Text style={styles.centerBookButtonText}>Book</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('Messages')}
          style={styles.navTabItem}
          activeOpacity={0.8}
        >
          <View style={{ position: 'relative' }}>
            <MessageSquare size={22} color={activeTab === 'Messages' ? '#2563EB' : '#94A3B8'} />
            <View style={styles.msgBadgeCircle}>
              <Text style={styles.msgBadgeText}>2</Text>
            </View>
          </View>
          <Text style={[styles.navTabLabel, activeTab === 'Messages' && styles.navTabLabelActive]}>
            Messages
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab('Profile')}
          style={styles.navTabItem}
          activeOpacity={0.8}
        >
          <User size={22} color={activeTab === 'Profile' ? '#2563EB' : '#94A3B8'} />
          <Text style={[styles.navTabLabel, activeTab === 'Profile' && styles.navTabLabelActive]}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 95,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  menuIconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  userName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bellIconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  heroCard: {
    backgroundColor: '#2563EB',
    borderRadius: 26,
    padding: 20,
    marginBottom: 22,
  },
  heroMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroLeftCol: {
    flex: 1,
    paddingRight: 10,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 6,
    lineHeight: 26,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#DBEAFE',
    marginBottom: 16,
    lineHeight: 17,
  },
  heroCtaButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
  },
  heroCtaText: {
    color: '#2563EB',
    fontWeight: '800',
    fontSize: 12,
  },
  heroArrowCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroRightGraphicBox: {
    width: 140,
    height: 130,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    position: 'relative',
    overflow: 'hidden',
  },
  heroDoctorImage: {
    width: '100%',
    height: '100%',
  },
  floatingRatingBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
  },
  ratingBadgeValue: {
    fontSize: 11,
    fontWeight: '900',
    color: '#0F172A',
  },
  ratingBadgeLabel: {
    fontSize: 7,
    color: '#64748B',
    marginTop: 1,
  },
  heroFeatureStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  featurePillItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featurePillText: {
    fontSize: 10,
    color: '#DBEAFE',
    fontWeight: '600',
  },
  quickGridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: 22,
  },
  quickCardItem: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
  },
  quickIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickCardLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  dualCardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  healthTipCard: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  saveMoreCard: {
    flex: 1,
    backgroundColor: '#ECFEFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CFFAFE',
  },
  tipHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
  },
  tipHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#16A34A',
  },
  saveHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0891B2',
  },
  tipSubtitle: {
    fontSize: 10,
    color: '#475569',
    lineHeight: 14,
  },
  knowMoreText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#16A34A',
  },
  viewOffersBtn: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#0891B2',
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  viewOffersBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0891B2',
  },
  supportCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  supportIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  supportTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
  },
  supportSub: {
    fontSize: 9,
    color: '#64748B',
  },
  chatNowPillBtn: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  chatNowPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0F172A',
  },
  greenOnlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  helplineNumberText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#2563EB',
    marginTop: 1,
  },
  helplineSubText: {
    fontSize: 9,
    color: '#64748B',
  },
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 72,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 6,
  },
  navTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  navTabLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 2,
  },
  navTabLabelActive: {
    color: '#2563EB',
    fontWeight: '900',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -6,
    width: 20,
    height: 3,
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },
  centerFloatingBookButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -24,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  centerBookButtonText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    marginTop: 1,
  },
  msgBadgeCircle: {
    position: 'absolute',
    top: -3,
    right: -6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  msgBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },
});
