import { initializeApp, getApps } from 'firebase/app';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);

export async function sendFirebasePasswordReset(email: string, continueUrl?: string) {
  const actionCodeSettings = continueUrl
    ? { url: continueUrl, handleCodeInApp: false }
    : undefined;

  await sendPasswordResetEmail(firebaseAuth, email.trim(), actionCodeSettings);
}