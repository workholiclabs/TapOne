import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { ensureFirebase, getAuthInstance } from '../services/firebase/config';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '';

export async function signInWithGoogle(): Promise<{
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
} | null> {
  try {
    if (!GOOGLE_WEB_CLIENT_ID) {
      if (__DEV__) {
        console.warn('[GoogleAuth] EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID not set');
      }
      return null;
    }

    const redirectUri = AuthSession.makeRedirectUri({
      scheme: 'tapone',
      path: 'redirect',
    });

    const request = new AuthSession.AuthRequest({
      clientId: GOOGLE_WEB_CLIENT_ID,
      redirectUri,
      responseType: AuthSession.ResponseType.IdToken,
      scopes: ['profile', 'email'],
      usePKCE: false,
    });

    const discovery = {
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    };

    const result = await request.promptAsync(discovery);

    if (result.type !== 'success') return null;

    const { id_token } = result.params;

    if (!id_token) return null;

    const enabled = await ensureFirebase();
    if (!enabled) return null;

    const credential = GoogleAuthProvider.credential(id_token);
    const userCredential = await signInWithCredential(getAuthInstance(), credential);

    return {
      id: userCredential.user.uid,
      email: userCredential.user.email || '',
      displayName: userCredential.user.displayName || '',
      photoURL: userCredential.user.photoURL,
    };
  } catch (error: unknown) {
    if (__DEV__) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.warn('[GoogleAuth] Sign-in failed:', message);
    }
    return null;
  }
}
