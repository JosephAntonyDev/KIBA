import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";
import type { Identity } from "./ports";

// Public Firebase web client. API authorization always requires a signed ID token.
const auth = getAuth(
  initializeApp({
    apiKey: "AIzaSyAExhIdTSQ1zLuSIM24ularEp0ETnpQ_GM",
    authDomain: "kiba-46557.firebaseapp.com",
    projectId: "kiba-46557",
    appId: "1:1290540688:web:495aebb8818d8ba181aa15",
  }),
);
auth.languageCode = "es";
const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: "select_account" });
export const firebase: Identity = {
  observe: (listener) =>
    onAuthStateChanged(auth, (user) =>
      listener(
        user
          ? {
              uid: user.uid,
              email: user.email ?? "",
              token: (refresh) => user.getIdToken(refresh),
            }
          : null,
      ),
    ),
  async google() {
    await signInWithPopup(auth, google);
  },
  async login(email, password) {
    await signInWithEmailAndPassword(auth, email, password);
  },
  async register(email, password) {
    await createUserWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password,
    );
  },
  async recover(email) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      if ((error as { code?: string }).code !== "auth/user-not-found")
        throw error;
    }
  },
  logout: () => signOut(auth),
};
