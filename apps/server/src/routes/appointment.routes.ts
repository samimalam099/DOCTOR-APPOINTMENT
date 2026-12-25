import { Router } from 'express';
import { optionalAuthenticateToken } from '../middlewares/auth.middleware';
import { getAvailableSlots, bookAppointment, getMyAppointments } from '../controllers/appointment.controller';

const router = Router();

router.get('/doctors/:doctorId/slots', optionalAuthenticateToken as any, getAvailableSlots as any);
router.post('/book', optionalAuthenticateToken as any, bookAppointment as any);
router.get('/my-appointments', optionalAuthenticateToken as any, getMyAppointments as any);

export default router;
