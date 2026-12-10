import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  ensureUserProfile: (targetUser?: User | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const profileEnsuredUidRef = useRef<string | null>(null);

  const ensureUserProfile = useCallback(async (targetUser?: User | null) => {
    const activeUser = targetUser ?? auth.currentUser;
    if (!activeUser) return;
    if (profileEnsuredUidRef.current === activeUser.uid) return;

    const userPath = `users/${activeUser.uid}`;
    const userRef = doc(db, 'users', activeUser.uid);

    try {
      const snap = await getDoc(userRef);
      const safeDisplayName = (activeUser.displayName || activeUser.email?.split('@')[0] || 'Fresher Learner').slice(0, 120);
      const safeEmail = (activeUser.email || '').slice(0, 254);
      const safePhoto = (activeUser.photoURL || '').slice(0, 512);

      if (!snap.exists()) {
        await setDoc(userRef, {
          uid: activeUser.uid,
          email: safeEmail,
          displayName: safeDisplayName,
          photoURL: safePhoto,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const existingData = snap.data();
        if (existingData.displayName !== safeDisplayName || existingData.photoURL !== safePhoto) {
          await setDoc(
            userRef,
            {
              uid: existingData.uid,
              email: existingData.email,
              displayName: safeDisplayName,
              photoURL: safePhoto,
              createdAt: existingData.createdAt,
              updatedAt: serverTimestamp(),
            },
            { merge: false }
          );
        }
      }
      profileEnsuredUidRef.current = activeUser.uid;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      if (!nextUser) {
        profileEnsuredUidRef.current = null;
      }
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void ensureUserProfile(nextUser).catch((err) => {
          console.error('Failed to sync user profile:', err);
        });
      }
    });
    return () => unsubscribe();
  }, [ensureUserProfile]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(credential.user);
      return credential.user;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Allow popups for this site and try signing in again.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to complete Google sign-in.');
      }
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }, [ensureUserProfile]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    profileEnsuredUidRef.current = null;
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to sign out.');
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isSigningIn,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOutUser,
        ensureUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
