import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as fbSignOut,
  sendPasswordResetEmail, sendEmailVerification, onAuthStateChanged, updateProfile, reload, type User,
} from 'firebase/auth';
import { auth, firebaseConfigured } from '@/services/firebase';

export interface AuthUser { uid: string; email: string; displayName: string; emailVerified: boolean; isDemo: false }
interface AuthContextValue {
  user: AuthUser | null; loading: boolean; firebaseReady: boolean;
  signup: (name: string, email: string, password: string) => Promise<{ needsVerification: boolean }>;
  login: (email: string, password: string) => Promise<void>; logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);
const configurationError = 'Firebase is not configured. Add the VITE_FIREBASE_* values from your Firebase project to .env, enable Email/Password sign-in, and restart the frontend. Demo authentication is disabled for security.';
function mapUser(u: User): AuthUser {
  return { uid: u.uid, email: u.email ?? '', displayName: u.displayName ?? u.email?.split('@')[0] ?? 'Farmer', emailVerified: u.emailVerified, isDemo: false };
}
function friendlyAuthError(error: unknown): string {
  const code = error instanceof Error && 'code' in error ? String((error as { code: unknown }).code) : '';
  const messages: Record<string, string> = {
    'auth/invalid-credential': 'Incorrect email or password. Please try again.', 'auth/wrong-password': 'Incorrect email or password. Please try again.',
    'auth/user-not-found': 'No account was found for this email address.', 'auth/invalid-email': 'That email address does not look valid.',
    'auth/email-already-in-use': 'An account with this email already exists. Try logging in instead.', 'auth/weak-password': 'Password is too weak. Use at least 8 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait and try again.', 'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/operation-not-allowed': 'Enable Email/Password sign-in in Firebase Authentication settings.',
  };
  return messages[code] ?? (error instanceof Error ? error.message : 'Something went wrong. Please try again.');
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!auth) { setUser(null); setLoading(false); return; }
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser && !firebaseUser.emailVerified) {
        setUser(null);
        void fbSignOut(auth);
      } else {
        setUser(firebaseUser ? mapUser(firebaseUser) : null);
      }
      setLoading(false);
    });
  }, []);
  const value = useMemo<AuthContextValue>(() => ({
    user, loading, firebaseReady: firebaseConfigured,
    signup: async (name, email, password) => {
      if (!auth) throw new Error(configurationError);
      try { const cred = await createUserWithEmailAndPassword(auth, email, password); await updateProfile(cred.user, { displayName: name }); await sendEmailVerification(cred.user); return { needsVerification: true }; }
      catch (error) { throw new Error(friendlyAuthError(error)); }
    },
    login: async (email, password) => {
      if (!auth) throw new Error(configurationError);
      try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await reload(credential.user);
        if (!credential.user.emailVerified) {
          await fbSignOut(auth);
          throw new Error('Please verify your email using the link we sent before logging in.');
        }
      } catch (error) { throw new Error(friendlyAuthError(error)); }
    },
    logout: async () => { if (!auth) throw new Error(configurationError); await fbSignOut(auth); },
    resetPassword: async (email) => { if (!auth) throw new Error(configurationError); try { await sendPasswordResetEmail(auth, email); } catch (error) { throw new Error(friendlyAuthError(error)); } },
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(): AuthContextValue { const ctx = useContext(AuthContext); if (!ctx) throw new Error('useAuth must be used within AuthProvider'); return ctx; }
