import { Response } from 'express';
import { RtcTokenBuilder, RtcRole } from 'agora-token';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { prisma } from '../prisma';

const AGORA_APP_ID = process.env.AGORA_APP_ID || 'agora_demo_app_id_docconnect';
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE || 'agora_demo_certificate_docconnect';

export const getRtcToken = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params; // Appointment ID
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'User unauthorized' });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true, patient: true },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Verify user is either patient or doctor in this appointment
    if (appointment.patientId !== userId && appointment.doctorId !== userId) {
      return res.status(403).json({ success: false, message: 'Unauthorized for this video call session' });
    }

    const channelName = appointment.meetingRoomId;
    const uid = Math.floor(Math.random() * 100000); // Random integer UID for Agora RTC
    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 3600 * 2; // Token valid for 2 hours
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    // Generate token
    let token = '';
    if (AGORA_APP_ID && AGORA_APP_CERTIFICATE && !AGORA_APP_ID.includes('demo')) {
      token = RtcTokenBuilder.buildTokenWithUid(
        AGORA_APP_ID,
        AGORA_APP_CERTIFICATE,
        channelName,
        uid,
        role,
        privilegeExpiredTs,
        privilegeExpiredTs
      );
    } else {
      token = `demo-rtc-token-${channelName}-${uid}`;
    }

    return res.status(200).json({
      success: true,
      appId: AGORA_APP_ID,
      channelName,
      token,
      uid,
      appointmentId: appointment.id,
    });
  } catch (error: any) {
    console.error('Get RTC Token Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to generate video token' });
  }
};
