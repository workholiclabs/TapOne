import Razorpay from 'razorpay';
import crypto from 'crypto';
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from '../config';
import { RazorpayOrder, RazorpayPayment, RazorpayRefund } from '../types';
import { logger } from '../utils/logger';

let razorpayInstance: Razorpay | null = null;

function getRazorpayInstance(): Razorpay {
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

export async function createOrder(params: {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  const instance = getRazorpayInstance();
  const order = await instance.orders.create({
    amount: params.amount,
    currency: params.currency,
    receipt: params.receipt,
    notes: params.notes,
  });
  logger.info('Razorpay order created', { orderId: order.id });
  return order as unknown as RazorpayOrder;
}

export function verifySignature(params: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${params.razorpay_order_id}|${params.razorpay_payment_id}`)
    .digest('hex');
  return expectedSignature === params.razorpay_signature;
}

export async function capturePayment(
  paymentId: string,
  amount: number,
  currency: string
): Promise<RazorpayPayment> {
  const instance = getRazorpayInstance();
  const payment = await instance.payments.capture(paymentId, amount, currency);
  logger.info('Payment captured', { paymentId });
  return payment as unknown as RazorpayPayment;
}

export async function fetchPayment(paymentId: string): Promise<RazorpayPayment> {
  const instance = getRazorpayInstance();
  const payment = await instance.payments.fetch(paymentId);
  return payment as unknown as RazorpayPayment;
}

export async function fetchOrder(orderId: string): Promise<RazorpayOrder> {
  const instance = getRazorpayInstance();
  const order = await instance.orders.fetch(orderId);
  return order as unknown as RazorpayOrder;
}

export async function createRefund(
  paymentId: string,
  amount?: number
): Promise<RazorpayRefund> {
  const instance = getRazorpayInstance();
  const refund = await instance.payments.refund(paymentId, {
    amount,
    speed: 'normal',
  });
  logger.info('Refund created', { paymentId, refundId: refund.id });
  return refund as unknown as RazorpayRefund;
}

export function verifyWebhookSignature(
  body: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex');
  return expectedSignature === signature;
}
