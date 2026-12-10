import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import Member from '../models/Member.js';
import { clearSession, createSession } from '../middleware/auth.js';

const scryptAsync = promisify(scrypt);

const normalizeEmail = (email) => email.trim().toLowerCase();

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString('hex');
  const key = await scryptAsync(password, salt, 64);
  return `${salt}:${Buffer.from(key).toString('hex')}`;
};

const verifyPassword = async (password, storedHash) => {
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex || expectedHex.length !== 128) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const derived = Buffer.from(await scryptAsync(password, salt, expected.length));
  return expected.length === derived.length && timingSafeEqual(expected, derived);
};

const safeStringEquals = (left, right) => {
  const leftHash = createHash('sha256').update(left).digest();
  const rightHash = createHash('sha256').update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
};

const publicMember = (member) => ({
  id: member._id,
  role: 'member',
  fullName: member.fullName,
  email: member.email,
  phone: member.phone
});

export const adminLogin = async (req, res) => {
  const { email, password } = req.body ?? {};
  const configuredEmail = process.env.ADMIN_EMAIL;
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredEmail || !configuredPassword || configuredPassword.length < 16) {
    return res.status(503).json({
      message: 'Admin login requires ADMIN_EMAIL and an ADMIN_PASSWORD of at least 16 characters.'
    });
  }
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  if (
    !safeStringEquals(normalizeEmail(email), normalizeEmail(configuredEmail)) ||
    !safeStringEquals(password, configuredPassword)
  ) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  try {
    await clearSession(req, res);
    await createSession(res, 'admin');
    return res.status(200).json({
      user: { role: 'admin', email: normalizeEmail(configuredEmail) }
    });
  } catch (error) {
    console.error('Admin sign-in failed:', error);
    return res.status(500).json({ message: 'Unable to sign in right now.' });
  }
};

export const registerMember = async (req, res) => {
  const { fullName, email, phone, password } = req.body ?? {};
  if (
    typeof fullName !== 'string' || !fullName.trim() ||
    typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof phone !== 'string' || !phone.trim() ||
    typeof password !== 'string' || password.length < 10 || password.length > 128
  ) {
    return res.status(400).json({
      message: 'Enter your name, a valid email, phone number, and a password of 10–128 characters.'
    });
  }

  try {
    const normalizedEmail = normalizeEmail(email);
    const exists = await Member.exists({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({ message: 'An account already exists for this email.' });
    }

    const member = await Member.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: await hashPassword(password)
    });
    await clearSession(req, res);
    await createSession(res, 'member', member._id);
    return res.status(201).json({ user: publicMember(member) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account already exists for this email.' });
    }
    console.error('Member account creation failed:', error);
    return res.status(500).json({ message: 'Unable to create your account right now.' });
  }
};

export const memberLogin = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const member = await Member.findOne({ email: normalizeEmail(email) }).select('+passwordHash');
    if (!member || !(await verifyPassword(password, member.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    await clearSession(req, res);
    await createSession(res, 'member', member._id);
    return res.status(200).json({ user: publicMember(member) });
  } catch (error) {
    console.error('Member sign-in failed:', error);
    return res.status(500).json({ message: 'Unable to sign in right now.' });
  }
};

export const getCurrentUser = async (req, res) => {
  if (req.auth.role === 'admin') {
    return res.status(200).json({
      user: { role: 'admin', email: normalizeEmail(process.env.ADMIN_EMAIL) }
    });
  }

  try {
    const member = await Member.findById(req.auth.memberId);
    if (!member) {
      await clearSession(req, res);
      return res.status(401).json({ message: 'Member account not found. Please sign in again.' });
    }
    return res.status(200).json({ user: publicMember(member) });
  } catch (error) {
    console.error('Failed to load signed-in account:', error);
    return res.status(500).json({ message: 'Unable to load your account right now.' });
  }
};

export const logout = async (req, res) => {
  try {
    await clearSession(req, res);
    return res.status(200).json({ message: 'Signed out successfully.' });
  } catch (error) {
    console.error('Sign-out failed:', error);
    return res.status(500).json({ message: 'Unable to sign out right now.' });
  }
};
