import { Request, Response } from 'express';
import Stripe from 'stripe';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { prisma } from '../prisma';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_mock_stripe_key';
const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: '2024-04-10' as any });

export const createPaymentIntent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { appointmentId, amount } = req.body;
    const userId = req.user?.userId;

    if (!appointmentId || !amount) {
      return res.status(400).json({ success: false, message: 'appointmentId and amount are required' });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Amount in cents
    const amountInCents = Math.round(Number(amount) * 100);

    let clientSecret = '';
    let paymentIntentId = '';

    if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('mock')) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: 'usd',
        metadata: {
          appointmentId,
          userId: userId || '',
        },
      });
      clientSecret = paymentIntent.client_secret || '';
      paymentIntentId = paymentIntent.id;
    } else {
      // Development mock payment intent
      paymentIntentId = `pi_mock_${Date.now()}`;
      clientSecret = `${paymentIntentId}_secret_mock`;
    }

    return res.status(200).json({
      success: true,
      clientSecret,
      paymentIntentId,
      amount,
      currency: 'usd',
    });
  } catch (error: any) {
    console.error('Create Payment Intent Error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Payment intent creation failed' });
  }
};

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } else {
      event = req.body;
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const appointmentId = paymentIntent.metadata?.appointmentId;

      if (appointmentId) {
        await prisma.appointment.update({
          where: { id: appointmentId },
          data: {
            paymentStatus: 'PAID',
            status: 'SCHEDULED',
          },
        });
        console.log(`Appointment ${appointmentId} confirmed via Stripe Webhook`);
      }
    }

    return res.status(200).json({ received: true });
  } catch (err: any) {
    console.error('Stripe Webhook Error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
};

export const confirmPaymentManual = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { appointmentId } = req.body;

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        paymentStatus: 'PAID',
        status: 'SCHEDULED',
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Payment confirmed successfully',
      data: updated,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
