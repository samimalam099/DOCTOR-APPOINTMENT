import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import { getRtcToken } from '../controllers/telemedicine.controller';

const router = Router();

router.get('/appointments/:id/rtc-token', authenticateToken as any, getRtcToken as any);

export default router;
