import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import firebaseAppletConfig from '../../firebase-applet-config.json';
import { auth as primaryAuth } from './firebase';

const SECONDARY_APP_NAME = 'floraxenEmployeeProvisioner';

function getSecondaryAuth(): Auth | null {
  try {
    const resolvedConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseAppletConfig.apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig.authDomain,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig.storageBucket,
      messagingSenderId:
        import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig.messagingSenderId,
      appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseAppletConfig.appId,
    };
    if (!resolvedConfig.apiKey || !resolvedConfig.projectId) return null;
    const secondaryApp: FirebaseApp = getApps().some((a) => a.name === SECONDARY_APP_NAME)
      ? getApp(SECONDARY_APP_NAME)
      : initializeApp(resolvedConfig, SECONDARY_APP_NAME);
    return getAuth(secondaryApp);
  } catch (err) {
    console.error('Secondary Firebase Auth initialization failed:', err);
    return null;
  }
}

export interface ProvisionResult {
  ok: boolean;
  uid?: string;
  authProviderDisabled?: boolean;
  emailAlreadyExists?: boolean;
  error?: string;
}

/**
 * Provisions a real Firebase Authentication email/password user via a secondary Firebase app
 * instance so the currently signed-in Owner session is NEVER interrupted or replaced.
 * Passwords are never saved to Firestore.
 */
export async function provisionEmployeeAuthUser(
  email: string,
  tempPassword: string
): Promise<ProvisionResult> {
  const secondaryAuth = getSecondaryAuth();
  if (!secondaryAuth) {
    return {
      ok: false,
      error: 'Firebase Authentication is not configured in this environment.',
    };
  }

  try {
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email.trim(), tempPassword);
    const createdUid = credential.user.uid;
    await firebaseSignOut(secondaryAuth);
    return { ok: true, uid: createdUid };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return {
        ok: false,
        authProviderDisabled: true,
        error:
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method -> Email/Password -> Enable). Profile saved as Pending Login Activation.',
      };
    }
    if (code === 'auth/email-already-in-use') {
      return {
        ok: false,
        emailAlreadyExists: true,
        error:
          'This email already exists in Firebase Authentication. You can send a password reset email or use a different official email address.',
      };
    }
    if (code === 'auth/weak-password') {
      return { ok: false, error: 'Temporary password must be at least 6 characters long.' };
    }
    if (code === 'auth/invalid-email') {
      return { ok: false, error: 'Please provide a valid email address.' };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to create Firebase Auth account.',
    };
  }
}

export async function sendEmployeePasswordReset(email: string): Promise<{ ok: boolean; error?: string }> {
  if (!primaryAuth) {
    return { ok: false, error: 'Firebase Authentication is not configured.' };
  }
  try {
    await sendPasswordResetEmail(primaryAuth, email.trim());
    return { ok: true };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/user-not-found') {
      return { ok: false, error: 'No Firebase Auth account exists for this email yet.' };
    }
    if (code === 'auth/operation-not-allowed') {
      return { ok: false, error: 'Email/Password sign-in is not yet enabled in Firebase Console.' };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to send password reset email.',
    };
  }
}
