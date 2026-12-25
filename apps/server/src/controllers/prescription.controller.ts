import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { prisma } from '../prisma';

export const createPrescription = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { appointmentId, diagnosis, medicines, instructions } = req.body;
    const doctorUserId = req.user?.userId;

    if (!appointmentId || !diagnosis || !medicines) {
      return res.status(400).json({ success: false, message: 'appointmentId, diagnosis, and medicines are required' });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.doctorId !== doctorUserId && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only the assigned doctor can issue a prescription' });
    }

    const prescription = await prisma.prescription.create({
      data: {
        appointmentId,
        diagnosis,
        medicines, // JSON array
        instructions,
      },
    });

    // Mark appointment as COMPLETED upon issuing prescription
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'COMPLETED' },
    });

    return res.status(201).json({
      success: true,
      message: 'E-Prescription issued successfully',
      data: prescription,
    });
  } catch (error: any) {
    console.error('Create Prescription Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to create prescription' });
  }
};

export const getPrescriptionByAppointment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { appointmentId } = req.params;

    const prescription = await prisma.prescription.findUnique({
      where: { appointmentId },
      include: {
        appointment: {
          include: {
            doctor: { select: { name: true, email: true } },
            patient: { select: { name: true, email: true, phone: true } },
          },
        },
      },
    });

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' });
    }

    return res.status(200).json({ success: true, data: prescription });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
