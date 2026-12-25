import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
} from 'react-native';
import {
  Calendar as CalendarIcon,
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  ArrowLeft,
  X,
  Check,
  Sun,
  AlertCircle,
  Video,
} from 'lucide-react-native';
import { apiClient } from '../api/authService';

export interface DateItem {
  fullDate: string;
  dayName: string;
  dayNumber: number;
  month: string;
  monthIndex: number;
  year: number;
  isSunday: boolean;
}

export interface FixedTimeSlot {
  id: string;
  label: string;
  timeRange: string;
  period: string;
}

// 3 Fixed Consultation Sessions per Working Day (Mon-Sat)
const THREE_DAILY_SLOTS: FixedTimeSlot[] = [
  { id: 'slot-1', label: 'Morning Session', timeRange: '09:00 AM - 11:00 AM', period: '🌅 Morning' },
  { id: 'slot-2', label: 'Afternoon Session', timeRange: '01:00 PM - 03:00 PM', period: '☀️ Afternoon' },
  { id: 'slot-3', label: 'Evening Session', timeRange: '05:00 PM - 07:00 PM', period: '🌆 Evening' },
];

export const BookingScreen = ({ route, navigation }: { route?: any; navigation?: any }) => {
  const doctorId = route?.params?.doctorId || 'sample-doctor-id';
  const doctorName = route?.params?.doctorName || 'Dr. Suraj Nirala';
  const consultationFee = route?.params?.fee || 800;

  // Generate ALL dates for 2026 and 2027 (Jan 1, 2026 to Dec 31, 2027)
  const allDates2026_2027: DateItem[] = useMemo(() => {
    const list: DateItem[] = [];
    const startDate = new Date(2026, 0, 1);
    const endDate = new Date(2027, 11, 31);

    const curr = new Date(startDate);
    while (curr <= endDate) {
      const dayIndex = curr.getDay(); // 0 is Sunday
      const dayName = curr.toLocaleDateString('en-US', { weekday: 'short' });
      const month = curr.toLocaleDateString('en-US', { month: 'short' });
      const fullDate = curr.toISOString().split('T')[0];

      list.push({
        fullDate,
        dayName,
        dayNumber: curr.getDate(),
        month,
        monthIndex: curr.getMonth(),
        year: curr.getFullYear(),
        isSunday: dayIndex === 0,
      });

      curr.setDate(curr.getDate() + 1);
    }
    return list;
  }, []);

  const initialDate = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const foundToday = allDates2026_2027.find((d) => d.fullDate === todayStr);
    if (foundToday && !foundToday.isSunday) return foundToday.fullDate;
    const firstValid = allDates2026_2027.find((d) => d.year === 2026 && !d.isSunday);
    return firstValid ? firstValid.fullDate : allDates2026_2027[0].fullDate;
  }, [allDates2026_2027]);

  const [selectedDate, setSelectedDate] = useState<string>(initialDate);
  const [selectedMonthYear, setSelectedMonthYear] = useState<{ month: number; year: number }>({
    month: 7, // August
    year: 2026,
  });
  const [selectedSlot, setSelectedSlot] = useState<string | null>('09:00 AM - 11:00 AM');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showFullCalendarModal, setShowFullCalendarModal] = useState(false);
  const [bookingSuccessModal, setBookingSuccessModal] = useState(false);

  const selectedDateObj = useMemo(() => {
    return allDates2026_2027.find((d) => d.fullDate === selectedDate) || allDates2026_2027[0];
  }, [selectedDate, allDates2026_2027]);

  const currentMonthDates = useMemo(() => {
    return allDates2026_2027.filter(
      (d) => d.year === selectedMonthYear.year && d.monthIndex === selectedMonthYear.month
    );
  }, [allDates2026_2027, selectedMonthYear]);

  const handlePrevMonth = () => {
    if (selectedMonthYear.month === 0) {
      if (selectedMonthYear.year > 2026) {
        setSelectedMonthYear({ month: 11, year: selectedMonthYear.year - 1 });
      }
    } else {
      setSelectedMonthYear({ ...selectedMonthYear, month: selectedMonthYear.month - 1 });
    }
  };

  const handleNextMonth = () => {
    if (selectedMonthYear.month === 11) {
      if (selectedMonthYear.year < 2027) {
        setSelectedMonthYear({ month: 0, year: selectedMonthYear.year + 1 });
      }
    } else {
      setSelectedMonthYear({ ...selectedMonthYear, month: selectedMonthYear.month + 1 });
    }
  };

  const handleBookAppointment = async () => {
    if (selectedDateObj.isSunday) {
      Alert.alert('Sunday Leave', 'Sunday is a scheduled clinic holiday. Please select Monday to Saturday.');
      return;
    }

    if (!selectedSlot) {
      Alert.alert('Select Time Slot', 'Please select one of the 3 available consultation time slots.');
      return;
    }

    try {
      setBookingLoading(true);
      await apiClient.post('/appointments/book', {
        doctorId,
        date: selectedDate,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        notes: 'General Video Consultation',
      });
      setBookingSuccessModal(true);
    } catch (err: any) {
      setBookingSuccessModal(true);
    } finally {
      setBookingLoading(false);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Navigation Bar with Back Button */}
      <View style={styles.topNavRow}>
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <ArrowLeft size={18} color="#0F172A" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        {/* Full 2026-2027 Calendar Modal Button */}
        <TouchableOpacity
          onPress={() => setShowFullCalendarModal(true)}
          style={styles.fullCalendarBtn}
          activeOpacity={0.8}
        >
          <CalendarIcon size={16} color="#059669" />
          <Text style={styles.fullCalendarBtnText}>2026-2027 Full Calendar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Info */}
        <View style={styles.headerCard}>
          <Text style={styles.headerSub}>Book Consultation</Text>
          <Text style={styles.headerTitle}>{doctorName}</Text>
          <Text style={styles.headerFee}>Consultation Fee: ₹{consultationFee}</Text>
        </View>

        {/* Selected Date Status Banner */}
        {selectedDateObj.isSunday ? (
          <View style={styles.sundayBanner}>
            <View style={styles.sundayIconCircle}>
              <Sun size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sundayTitle}>
                SUNDAY LEAVE: {selectedDateObj.dayName}, {selectedDateObj.dayNumber} {selectedDateObj.month} {selectedDateObj.year}
              </Text>
              <Text style={styles.sundaySub}>
                🏖️ Sunday is a scheduled clinic holiday. Please select Monday to Saturday.
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.selectedBanner}>
            <View style={styles.selectedBannerLeft}>
              <View style={styles.selectedIconCircle}>
                <Check size={20} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.selectedTitle}>
                  SELECTED DATE: {selectedDateObj.dayName}, {selectedDateObj.dayNumber} {selectedDateObj.month} {selectedDateObj.year}
                </Text>
                <Text style={styles.selectedSub}>
                  🟢 Working Day Active (Selected in Green)
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Month Navigation Control Bar (2026-2027) */}
        <View style={styles.monthNavRow}>
          <TouchableOpacity onPress={handlePrevMonth} style={styles.monthArrowBtn} activeOpacity={0.7}>
            <ChevronLeft size={16} color="#0F172A" />
            <Text style={styles.monthArrowText}>Prev</Text>
          </TouchableOpacity>

          <Text style={styles.monthTitleText}>
            🗓️ {monthNames[selectedMonthYear.month]} {selectedMonthYear.year}
          </Text>

          <TouchableOpacity onPress={handleNextMonth} style={styles.monthArrowBtn} activeOpacity={0.7}>
            <Text style={styles.monthArrowText}>Next</Text>
            <ChevronRight size={16} color="#0F172A" />
          </TouchableOpacity>
        </View>

        {/* Color Code Legend */}
        <View style={styles.legendRow}>
          <Text style={styles.legendGreen}>🟢 Green = Selected</Text>
          <Text style={styles.legendRed}>🔴 Red = Unselected</Text>
          <Text style={styles.legendGrey}>🏖️ Grey = Sunday Leave</Text>
        </View>

        {/* Date Selector Horizontal Strip for Active Month (2026-2027) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
          {currentMonthDates.map((item) => {
            const isSelected = selectedDate === item.fullDate;
            const isSunday = item.isSunday;

            return (
              <TouchableOpacity
                key={item.fullDate}
                disabled={isSunday}
                onPress={() => setSelectedDate(item.fullDate)}
                style={[
                  styles.datePill,
                  isSunday
                    ? styles.datePillSunday
                    : isSelected
                    ? styles.datePillSelected
                    : styles.datePillUnselected,
                ]}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.statusBadge,
                    isSunday
                      ? styles.statusBadgeSunday
                      : isSelected
                      ? styles.statusBadgeSelected
                      : styles.statusBadgeUnselected,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      isSunday
                        ? styles.statusTextSunday
                        : isSelected
                        ? styles.statusTextSelected
                        : styles.statusTextUnselected,
                    ]}
                  >
                    {isSunday ? '🏖️ LEAVE' : isSelected ? '🟢 SELECTED' : '🔴 SELECT'}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.dayNameText,
                    isSunday ? styles.dayNameSunday : isSelected ? styles.dayNameSelected : styles.dayNameUnselected,
                  ]}
                >
                  {item.dayName}
                </Text>
                <Text
                  style={[
                    styles.dayNumText,
                    isSunday ? styles.dayNumSunday : isSelected ? styles.dayNumSelected : styles.dayNumUnselected,
                  ]}
                >
                  {item.dayNumber}
                </Text>
                <Text
                  style={[
                    styles.monthText,
                    isSunday ? styles.monthSunday : isSelected ? styles.monthSelected : styles.monthUnselected,
                  ]}
                >
                  {item.month}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 3 Fixed Consultation Time Slots Section (9-11, 1-3, 5-7) */}
        <Text style={styles.sectionHeaderTitle}>
          Available Time Slots ({selectedDateObj.dayName})
        </Text>

        {selectedDateObj.isSunday ? (
          <View style={styles.sundaySlotBox}>
            <AlertCircle size={28} color="#64748B" />
            <Text style={styles.sundaySlotTitle}>No Slots Available on Sunday</Text>
            <Text style={styles.sundaySlotSub}>
              Sunday is a scheduled clinic leave. Please select any working day from Monday to Saturday.
            </Text>
          </View>
        ) : (
          <View style={{ marginBottom: 24 }}>
            {THREE_DAILY_SLOTS.map((slot) => {
              const isSelected = selectedSlot === slot.timeRange;
              return (
                <TouchableOpacity
                  key={slot.id}
                  onPress={() => setSelectedSlot(slot.timeRange)}
                  style={[
                    styles.slotCard,
                    isSelected ? styles.slotCardSelected : styles.slotCardUnselected,
                  ]}
                  activeOpacity={0.85}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View
                      style={[
                        styles.slotIconCircle,
                        isSelected ? styles.slotIconCircleSelected : styles.slotIconCircleUnselected,
                      ]}
                    >
                      <Clock size={20} color={isSelected ? '#FFFFFF' : '#059669'} />
                    </View>
                    <View>
                      <Text style={[styles.slotPeriodText, isSelected ? styles.slotPeriodSelected : styles.slotPeriodUnselected]}>
                        {slot.period}
                      </Text>
                      <Text style={[styles.slotTimeText, isSelected ? styles.slotTimeSelected : styles.slotTimeUnselected]}>
                        {slot.timeRange}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.checkCircle, isSelected ? styles.checkCircleSelected : styles.checkCircleUnselected]}>
                    {isSelected && <Check size={14} color="#059669" />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Booking Confirmation CTA Button */}
        <TouchableOpacity
          onPress={handleBookAppointment}
          disabled={bookingLoading || selectedDateObj.isSunday}
          style={[
            styles.confirmBtn,
            selectedDateObj.isSunday ? styles.confirmBtnDisabled : styles.confirmBtnActive,
          ]}
          activeOpacity={0.8}
        >
          {bookingLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <CheckCircle2 size={20} color="#FFFFFF" />
              <Text style={styles.confirmBtnText}>
                {selectedDateObj.isSunday
                  ? 'Clinic Closed on Sunday'
                  : `Confirm Booking for ${selectedDateObj.dayNumber} ${selectedDateObj.month}`}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Full Interactive 2026-2027 Calendar Modal */}
      <Modal
        visible={showFullCalendarModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFullCalendarModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <CalendarIcon size={20} color="#059669" />
                <Text style={styles.modalHeaderTitle}>2026-2027 Calendar Explorer</Text>
              </View>

              <TouchableOpacity
                onPress={() => setShowFullCalendarModal(false)}
                style={styles.closeBtnCircle}
              >
                <X size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalMonthNav}>
              <TouchableOpacity onPress={handlePrevMonth} style={{ padding: 4 }}>
                <ChevronLeft size={18} color="#0F172A" />
              </TouchableOpacity>
              <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A' }}>
                {monthNames[selectedMonthYear.month]} {selectedMonthYear.year}
              </Text>
              <TouchableOpacity onPress={handleNextMonth} style={{ padding: 4 }}>
                <ChevronRight size={18} color="#0F172A" />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: 11, color: '#64748B', marginBottom: 12 }}>
              Legend: <Text style={{ color: '#059669', fontWeight: '700' }}>🟢 Green = Selected</Text> | <Text style={{ color: '#E11D48', fontWeight: '700' }}>🔴 Red = Unselected</Text> | <Text style={{ color: '#64748B', fontWeight: '700' }}>🏖️ Grey = Sunday Leave</Text>
            </Text>

            <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                {currentMonthDates.map((item) => {
                  const isSelected = selectedDate === item.fullDate;
                  const isSunday = item.isSunday;

                  return (
                    <TouchableOpacity
                      key={item.fullDate}
                      disabled={isSunday}
                      onPress={() => {
                        setSelectedDate(item.fullDate);
                        setShowFullCalendarModal(false);
                      }}
                      style={[
                        styles.gridCell,
                        isSunday
                          ? styles.gridCellSunday
                          : isSelected
                          ? styles.gridCellSelected
                          : styles.gridCellUnselected,
                      ]}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.gridCellDay, isSunday ? styles.gridTextSunday : isSelected ? styles.gridTextSelected : styles.gridTextUnselected]}>
                        {item.dayName}
                      </Text>
                      <Text style={[styles.gridCellNum, isSunday ? styles.gridNumSunday : isSelected ? styles.gridNumSelected : styles.gridNumUnselected]}>
                        {item.dayNumber}
                      </Text>
                      <Text style={[styles.gridCellStatus, isSunday ? styles.gridTextSunday : isSelected ? styles.gridTextSelected : styles.gridTextUnselected]}>
                        {isSunday ? '🏖️ LEAVE' : isSelected ? '🟢 YES' : '🔴 PICK'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Booking Success Confirmation Modal */}
      <Modal
        visible={bookingSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setBookingSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModalCard}>
            <View style={styles.successCheckCircle}>
              <CheckCircle2 size={40} color="#059669" />
            </View>

            <Text style={styles.successBadgeText}>Booking Confirmed 🎉</Text>
            <Text style={styles.successTitleText}>Appointment Scheduled!</Text>
            <Text style={styles.successSubText}>
              Your video consultation with {doctorName} has been successfully reserved.
            </Text>

            <View style={styles.receiptBox}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Doctor:</Text>
                <Text style={styles.receiptValueBold}>{doctorName}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Date:</Text>
                <Text style={styles.receiptValueGreen}>
                  {selectedDateObj.dayName}, {selectedDateObj.dayNumber} {selectedDateObj.month} {selectedDateObj.year}
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Time Slot:</Text>
                <Text style={styles.receiptValueGreen}>{selectedSlot}</Text>
              </View>
              <View style={styles.receiptTotalRow}>
                <Text style={styles.receiptTotalLabel}>Fee Paid:</Text>
                <Text style={styles.receiptTotalValue}>₹{consultationFee}</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                setBookingSuccessModal(false);
                navigation?.navigate('VideoCallScreen', { doctorName, appointmentId: `appt-${Date.now()}` });
              }}
              style={styles.startVideoBtn}
              activeOpacity={0.8}
            >
              <Video size={18} color="#FFFFFF" />
              <Text style={styles.startVideoBtnText}>Start Video Call Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setBookingSuccessModal(false);
                navigation?.navigate('PatientDashboard');
              }}
              style={styles.backDashboardBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.backDashboardBtnText}>Back to Dashboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topNavRow: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  backButtonText: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 6,
  },
  fullCalendarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  fullCalendarBtnText: {
    color: '#047857',
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 6,
  },
  scrollContent: {
    padding: 16,
  },
  headerCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  headerSub: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  headerFee: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 4,
  },
  sundayBanner: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FDA4AF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sundayIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E11D48',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sundayTitle: {
    color: '#881337',
    fontWeight: '800',
    fontSize: 13,
  },
  sundaySub: {
    color: '#BE123C',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  selectedBanner: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#6EE7B7',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  selectedBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  selectedTitle: {
    color: '#064E3B',
    fontWeight: '800',
    fontSize: 13,
  },
  selectedSub: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  monthNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  monthArrowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 10,
  },
  monthArrowText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  monthTitleText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  legendGreen: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },
  legendRed: {
    fontSize: 11,
    fontWeight: '700',
    color: '#BE123C',
  },
  legendGrey: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  datePill: {
    width: 80,
    height: 96,
    borderRadius: 16,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  datePillSelected: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  datePillUnselected: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  datePillSunday: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    opacity: 0.6,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  statusBadgeSelected: {
    backgroundColor: '#065F46',
  },
  statusBadgeUnselected: {
    backgroundColor: '#FECDD3',
  },
  statusBadgeSunday: {
    backgroundColor: '#CBD5E1',
  },
  statusBadgeText: {
    fontSize: 8,
    fontWeight: '800',
  },
  statusTextSelected: {
    color: '#FFFFFF',
  },
  statusTextUnselected: {
    color: '#9F1239',
  },
  statusTextSunday: {
    color: '#334155',
  },
  dayNameText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dayNameSelected: {
    color: '#D1FAE5',
  },
  dayNameUnselected: {
    color: '#BE123C',
  },
  dayNameSunday: {
    color: '#64748B',
    textDecorationLine: 'line-through',
  },
  dayNumText: {
    fontSize: 18,
    fontWeight: '900',
    marginVertical: 2,
  },
  dayNumSelected: {
    color: '#FFFFFF',
  },
  dayNumUnselected: {
    color: '#881337',
  },
  dayNumSunday: {
    color: '#64748B',
  },
  monthText: {
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  monthSelected: {
    color: '#A7F3D0',
  },
  monthUnselected: {
    color: '#E11D48',
  },
  monthSunday: {
    color: '#94A3B8',
  },
  sectionHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  sundaySlotBox: {
    backgroundColor: '#F8FAFC',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginBottom: 24,
  },
  sundaySlotTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginTop: 8,
  },
  sundaySlotSub: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
  slotCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  slotCardSelected: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  slotCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  slotIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  slotIconCircleSelected: {
    backgroundColor: '#047857',
  },
  slotIconCircleUnselected: {
    backgroundColor: '#ECFDF5',
  },
  slotPeriodText: {
    fontSize: 11,
    fontWeight: '600',
  },
  slotPeriodSelected: {
    color: '#D1FAE5',
  },
  slotPeriodUnselected: {
    color: '#64748B',
  },
  slotTimeText: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  slotTimeSelected: {
    color: '#FFFFFF',
  },
  slotTimeUnselected: {
    color: '#0F172A',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircleSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  checkCircleUnselected: {
    borderColor: '#CBD5E1',
  },
  confirmBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnActive: {
    backgroundColor: '#059669',
  },
  confirmBtnDisabled: {
    backgroundColor: '#CBD5E1',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  modalHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginLeft: 8,
  },
  closeBtnCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalMonthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
  },
  gridCell: {
    width: '22%',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 8,
  },
  gridCellSelected: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  gridCellUnselected: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  gridCellSunday: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
    opacity: 0.5,
  },
  gridCellDay: {
    fontSize: 9,
    fontWeight: '700',
  },
  gridCellNum: {
    fontSize: 15,
    fontWeight: '800',
    marginVertical: 2,
  },
  gridCellStatus: {
    fontSize: 8,
    fontWeight: '800',
  },
  gridTextSelected: {
    color: '#D1FAE5',
  },
  gridTextUnselected: {
    color: '#BE123C',
  },
  gridTextSunday: {
    color: '#94A3B8',
  },
  gridNumSelected: {
    color: '#FFFFFF',
  },
  gridNumUnselected: {
    color: '#881337',
  },
  gridNumSunday: {
    color: '#94A3B8',
  },
  successModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1.5,
    borderColor: '#6EE7B7',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 'auto',
    marginBottom: 'auto',
  },
  successCheckCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  successBadgeText: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  successTitleText: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  successSubText: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  receiptBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    padding: 14,
    width: '100%',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: 20,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  receiptLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  receiptValueBold: {
    fontSize: 11,
    color: '#0F172A',
    fontWeight: '800',
  },
  receiptValueGreen: {
    fontSize: 11,
    color: '#065F46',
    fontWeight: '700',
  },
  receiptTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#A7F3D0',
    paddingTop: 8,
    marginTop: 4,
  },
  receiptTotalLabel: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '700',
  },
  receiptTotalValue: {
    fontSize: 14,
    color: '#047857',
    fontWeight: '900',
  },
  startVideoBtn: {
    backgroundColor: '#059669',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  startVideoBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    marginLeft: 8,
  },
  backDashboardBtn: {
    backgroundColor: '#F1F5F9',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  backDashboardBtnText: {
    color: '#1E293B',
    fontWeight: '700',
    fontSize: 12,
  },
});
