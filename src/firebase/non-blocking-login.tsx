
'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  UserCredential,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';

/** Initiate anonymous sign-in. Returns promise to allow error handling in UI. */
export function initiateAnonymousSignIn(authInstance: Auth): Promise<UserCredential> {
  return signInAnonymously(authInstance);
}

/** Initiate email/password sign-up. Returns promise to allow error handling in UI. */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  return createUserWithEmailAndPassword(authInstance, email, password);
}

/** Initiate email/password sign-in. Returns promise to allow error handling in UI. */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(authInstance, email, password);
}

/** Initiate password reset email. */
export function initiatePasswordReset(authInstance: Auth, email: string): Promise<void> {
  return sendPasswordResetEmail(authInstance, email);
}

/** 
 * Re-authenticates the current user with a magic password to check for 'approve' or 'delete' actions.
 */
export async function reauthenticateWithMagicWord(authInstance: Auth, magicWord: string): Promise<boolean> {
  const user = authInstance.currentUser;
  if (!user || !user.email) return false;

  try {
    const credential = EmailAuthProvider.credential(user.email, magicWord);
    await reauthenticateWithCredential(user, credential);
    return true;
  } catch (error) {
    return false;
  }
}

/** Deletes the currently authenticated user. */
export async function deleteCurrentUser(authInstance: Auth): Promise<void> {
  const user = authInstance.currentUser;
  if (user) {
    await deleteUser(user);
  }
}
