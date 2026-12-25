import { Router } from 'express';
import express from 'express';
import { authenticateToken } from '../middlewares/auth.middleware';
import { createPaymentIntent, handleStripeWebhook, confirmPaymentManual } from '../controllers/payment.controller';

const router = Router();

router.post('/create-intent', authenticateToken as any, createPaymentIntent as any);
router.post('/confirm', authenticateToken as any, confirmPaymentManual as any);
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

export default router;
