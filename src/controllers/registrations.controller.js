import { randomUUID } from 'node:crypto';
import Registration from '../models/Registration.js';
import Plan from '../models/Plan.js';
import DayPass from '../models/DayPass.js';

const chapaRequest = async (path, options = {}) => {
  const key = process.env.CHAPA_SECRET_KEY;
  if (!key) throw new Error('Chapa payments are not configured.');
  const response = await fetch(`https://api.chapa.global/v2${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(options.headers ?? {})
    }
  });
  const result = await response.json();
  if (!response.ok || result.status !== 'success') {
    throw new Error(result.message || 'Chapa request failed.');
  }
  return result.data;
};

export const createRegistration = async (req, res) => {
  let registration;
  try {
    const { planName, duration, branch, fullName, phone, email, startDate } = req.body ?? {};
    if (!planName || !duration || !branch || !fullName || !phone || !startDate || Number.isNaN(Date.parse(startDate))) {
      return res.status(400).json({ message: 'Please provide all required registration details.' });
    }

    const plan = await Plan.findOne({ name: planName }).lean();
    const dayPass = plan ? null : await DayPass.findOne({ name: planName }).lean();
    const price = plan
      ? (plan.periods?.find((period) => period.duration === duration)?.price ?? (plan.periods?.length ? null : plan.price))
      : dayPass?.price;
    const amountText = String(price ?? '').replace(/,/g, '').trim();
    const amount = /^\d+(?:\.\d{1,2})?$/.test(amountText) ? Number(amountText) : NaN;
    if (!price || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'The selected membership or price is no longer available.' });
    }

    const merchantReference = `SB${randomUUID().replaceAll('-', '').slice(0, 18)}`;
    registration = await Registration.create({
      member: req.auth?.role === 'member' ? req.auth.memberId : null,
      planName, duration, price: String(price), branch, fullName, phone, email: email ?? '', startDate,
      paymentMethod: 'chapa', paymentStatus: 'PENDING', merchantReference
    });

    const firstName = fullName.trim().split(/\s+/)[0];
    const lastName = fullName.trim().split(/\s+/).slice(1).join(' ') || firstName;
    const checkout = await chapaRequest('/payments/hosted', {
      method: 'POST',
      headers: { 'Idempotency-Key': merchantReference },
      body: JSON.stringify({
        amount: Math.round(amount * 100), currency: 'ETB', merchant_reference: merchantReference,
        customer: { first_name: firstName, last_name: lastName, email: email || undefined, phone_number: phone },
        return_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/?payment=return&tx_ref=${merchantReference}`,
        customization: { title: 'SweatBox Membership', description: `${planName} - ${duration}` }
      })
    });
    return res.status(201).json({ checkoutUrl: checkout.checkout_url });
  } catch (error) {
    if (registration) await Registration.deleteOne({ _id: registration._id }).catch(() => {});
    console.error('Failed to initialize Chapa checkout:', error.message);
    return res.status(502).json({ message: error.message || 'Unable to start payment. Please try again.' });
  }
};

export const verifyRegistrationPayment = async (req, res) => {
  try {
    const { tx_ref: merchantReference } = req.query;
    if (!merchantReference) return res.status(400).json({ message: 'Missing payment reference.' });
    const registration = await Registration.findOne({ merchantReference });
    if (!registration) return res.status(404).json({ message: 'Registration not found.' });
    if (registration.paymentStatus === 'PAID') return res.json({ status: 'PAID' });

    const verified = await chapaRequest(`/payments/${encodeURIComponent(merchantReference)}/verify`);
    const expectedAmount = Math.round(Number(registration.price.replace(/,/g, '')) * 100);
    if (verified.merchant_reference !== merchantReference || verified.currency !== 'ETB' || Number(verified.amount) !== expectedAmount) {
      return res.status(400).json({ message: 'Payment details did not match this registration.' });
    }
    if (verified.status === 'SUCCESS') {
      registration.paymentStatus = 'PAID';
      registration.chapaReference = verified.chapa_reference || '';
      await registration.save();
      return res.json({ status: 'PAID' });
    }
    return res.json({ status: verified.status || 'PENDING' });
  } catch (error) {
    console.error('Failed to verify Chapa payment:', error.message);
    return res.status(502).json({ message: 'Unable to verify payment yet. Please try again.' });
  }
};
