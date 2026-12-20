import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().some((a) => a.name === '[DEFAULT]') ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const logOutFirebase = () => signOut(auth);

/**
 * Isolated secondary Firebase Auth instance used strictly for Phone OTP verification.
 * Using a secondary instance prevents replacing the user's primary login session.
 */
const PHONE_VERIFIER_APP_NAME = 'rythumitra-phone-verifier';

export function getPhoneVerifyAuth() {
  const existing = getApps().find((a) => a.name === PHONE_VERIFIER_APP_NAME);
  const phoneApp = existing || initializeApp(firebaseConfig, PHONE_VERIFIER_APP_NAME);
  return getAuth(phoneApp);
}

export function normalizePhoneToE164(raw: string): string {
  const cleaned = raw.replace(/[\s()-]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) {
    return /^\+[1-9]\d{7,14}$/.test(cleaned) ? cleaned : '';
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `+91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  return '';
}

export { RecaptchaVerifier, signInWithPhoneNumber, signOut, type ConfirmationResult };

