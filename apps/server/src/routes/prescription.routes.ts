import { Router } from 'express';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware';
import { createPrescription, getPrescriptionByAppointment } from '../controllers/prescription.controller';

const router = Router();

router.post('/', authenticateToken as any, requireRole(['DOCTOR', 'ADMIN']) as any, createPrescription as any);
router.get('/appointment/:appointmentId', authenticateToken as any, getPrescriptionByAppointment as any);

export default router;
