import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import { prisma } from '../prisma';

const expo = new Expo({
  accessToken: process.env.EXPO_ACCESS_TOKEN,
});

export const sendPushNotification = async (pushToken: string, title: string, body: string, data?: any) => {
  if (!Expo.isExpoPushToken(pushToken)) {
    console.error(`Push token ${pushToken} is not a valid Expo push token`);
    return;
  }

  const messages: ExpoPushMessage[] = [
    {
      to: pushToken,
      sound: 'default',
      title,
      body,
      data,
    },
  ];

  try {
    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      console.log('Push notification tickets:', ticketChunk);
    }
  } catch (error) {
    console.error('Error dispatching push notification:', error);
  }
};

// Background cron/scheduler function to dispatch reminders 15 minutes prior to appointment
export const dispatchAppointmentReminders = async () => {
  try {
    const now = new Date();
    const fifteenMinsLater = new Date(now.getTime() + 15 * 60 * 1000);

    const upcomingAppointments = await prisma.appointment.findMany({
      where: {
        status: 'SCHEDULED',
        appointmentDate: {
          gte: now,
          lte: fifteenMinsLater,
        },
      },
      include: {
        patient: true,
        doctor: true,
      },
    });

    for (const appointment of upcomingAppointments) {
      if (appointment.patient.pushToken) {
        await sendPushNotification(
          appointment.patient.pushToken,
          'Telemedicine Reminder',
          `Your video consultation with Dr. ${appointment.doctor.name} starts in 15 minutes!`,
          { appointmentId: appointment.id }
        );
      }
    }
  } catch (error) {
    console.error('Error dispatching appointment reminders:', error);
  }
};
