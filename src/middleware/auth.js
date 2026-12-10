import { createHash, randomBytes } from 'node:crypto';
import AuthSession from '../models/AuthSession.js';

const COOKIE_NAME = 'sweatbox_session';
const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 7;

const getCookieToken = (req) => {
  const cookies = req.headers.cookie?.split(';') ?? [];
  const sessionCookie = cookies.find((cookie) =>
    cookie.trim().startsWith(`${COOKIE_NAME}=`)
  );
  return sessionCookie?.trim().slice(COOKIE_NAME.length + 1) || '';
};

const hashToken = (token) =>
  createHash('sha256').update(token).digest('hex');

const setSessionCookie = (res, token) => {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_LIFETIME_SECONDS}${secure}`
  );
};

export const createSession = async (res, role, member = null) => {
  const token = randomBytes(32).toString('base64url');
  await AuthSession.create({
    tokenHash: hashToken(token),
    role,
    member,
    expiresAt: new Date(Date.now() + SESSION_LIFETIME_SECONDS * 1000)
  });
  setSessionCookie(res, token);
};

export const clearSession = async (req, res) => {
  const token = getCookieToken(req);
  if (token) {
    await AuthSession.deleteOne({ tokenHash: hashToken(token) });
  }
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0${secure}`
  );
};

const attachSession = async (req, res, next, optional) => {
  const token = getCookieToken(req);
  if (!token && optional) return next();
  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }

  try {
    const session = await AuthSession.findOne({
      tokenHash: hashToken(token),
      expiresAt: { $gt: new Date() }
    }).lean();
    if (!session) {
      return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }

    req.auth = {
      role: session.role,
      memberId: session.member?.toString() ?? null
    };
    return next();
  } catch (error) {
    return next(error);
  }
};

export const requireAuth = (role) => (req, res, next) => {
  attachSession(req, res, (error) => {
    if (error) return next(error);
    if (req.auth && role && req.auth.role !== role) {
      return res.status(403).json({ message: 'You do not have permission to access this resource.' });
    }
    return next();
  }, false);
};

export const optionalAuth = (req, res, next) =>
  attachSession(req, res, next, true);
