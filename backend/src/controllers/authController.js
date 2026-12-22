const crypto = require('node:crypto');

const env = require('../config/env');
const authService = require('../services/authService');
const { httpError } = require('../utils/errors');

const GOOGLE_STATE_COOKIE = 'ck_google_state';
const GOOGLE_STATE_TTL_MS = 10 * 60 * 1000;
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const LOGIN_ERROR_URL = '/login?google=error';

function setRefreshCookie(res, refreshToken) {
  const cookie = env.auth.cookie;
  res.cookie(cookie.name, refreshToken, {
    httpOnly: true,
    secure: cookie.secure,
    sameSite: cookie.sameSite,
    domain: cookie.domain,
    path: cookie.path,
    maxAge: cookie.maxAgeMs,
  });
}

function clearRefreshCookie(res) {
  const cookie = env.auth.cookie;
  res.clearCookie(cookie.name, {
    httpOnly: true,
    secure: cookie.secure,
    sameSite: cookie.sameSite,
    domain: cookie.domain,
    path: cookie.path,
  });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await authService.verifyCredentials(email, password);
  const session = await authService.createSession(user);
  setRefreshCookie(res, session.refreshToken);
  res.status(200).json({ accessToken: session.accessToken, user: session.user });
}

async function register(req, res) {
  const user = await authService.registerReader(req.body);
  const session = await authService.createSession(user);
  setRefreshCookie(res, session.refreshToken);
  res.status(201).json({ accessToken: session.accessToken, user: session.user });
}

async function google(req, res) {
  const user = await authService.loginWithGoogle(req.body.credential);
  const session = await authService.createSession(user);
  setRefreshCookie(res, session.refreshToken);
  res.status(200).json({ accessToken: session.accessToken, user: session.user });
}

function googleConfig(req, res) {
  res.status(200).json({ googleClientId: env.google.clientId || null });
}

function googleStateCookieOptions(maxAge) {
  const cookie = env.auth.cookie;
  return {
    httpOnly: true,
    secure: cookie.secure,
    sameSite: cookie.sameSite,
    domain: cookie.domain,
    path: cookie.path,
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}

function signOAuthState(state) {
  return crypto
    .createHmac('sha256', env.auth.accessSecret)
    .update(state)
    .digest('base64url');
}

// Top-level browser navigations: no JSON body, no Origin header requirement.
// Any failure lands back on the login page with a generic error flag.
function googleStart(req, res) {
  const { clientId, clientSecret, redirectUri } = env.google;
  if (!clientId || !clientSecret || !redirectUri) {
    return res.redirect(LOGIN_ERROR_URL);
  }

  const state = crypto.randomBytes(32).toString('base64url');
  res.cookie(
    GOOGLE_STATE_COOKIE,
    `${state}.${signOAuthState(state)}`,
    googleStateCookieOptions(GOOGLE_STATE_TTL_MS),
  );

  const url = new URL(GOOGLE_AUTH_URL);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('prompt', 'select_account');

  return res.redirect(url.toString());
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

async function googleCallback(req, res) {
  const stateCookie = req.cookies ? req.cookies[GOOGLE_STATE_COOKIE] : undefined;
  res.clearCookie(GOOGLE_STATE_COOKIE, googleStateCookieOptions());

  const fail = () => res.redirect(LOGIN_ERROR_URL);

  try {
    const { code, state, error } = req.query || {};
    if (error || typeof code !== 'string' || typeof state !== 'string') {
      return fail();
    }

    const [cookieState, cookieSig] = String(stateCookie || '').split('.');
    if (
      !cookieState ||
      !safeEqual(cookieSig, signOAuthState(cookieState)) ||
      !safeEqual(state, cookieState)
    ) {
      return fail();
    }

    const user = await authService.loginWithGoogleCode(code);
    const session = await authService.createSession(user);
    setRefreshCookie(res, session.refreshToken);
    return res.redirect('/');
  } catch (err) {
    console.error('[api] google callback failed:', err && err.message);
    return fail();
  }
}

async function refresh(req, res) {
  const cookieName = env.auth.cookie.name;
  const refreshToken = req.cookies && req.cookies[cookieName];
  if (typeof refreshToken !== 'string' || refreshToken === '') {
    throw httpError(401, 'REFRESH_TOKEN_REQUIRED', 'Refresh token is required');
  }
  const rotated = await authService.rotateRefreshToken(refreshToken);
  setRefreshCookie(res, rotated.refreshToken);
  res.status(200).json({ accessToken: rotated.accessToken, user: rotated.user });
}

async function logout(req, res) {
  const cookieName = env.auth.cookie.name;
  const refreshToken = req.cookies && req.cookies[cookieName];
  await authService.revokeSession(refreshToken);
  clearRefreshCookie(res);
  res.status(204).send();
}

async function me(req, res) {
  res.status(200).json({ user: req.user });
}

module.exports = {
  login,
  register,
  google,
  googleConfig,
  googleStart,
  googleCallback,
  refresh,
  logout,
  me,
  setRefreshCookie,
  clearRefreshCookie,
};
