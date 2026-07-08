import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth, ensureFirebase } from '../services/firebase/config';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID = '293477901227-8rha4gubfkpth3ifi3imbhb38jhb8ckg.apps.googleusercontent.com';

export async function signInWithGoogle(): Promise<{
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
} | null> {
  try {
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
    if (!enabled || !auth) return null;

    const credential = GoogleAuthProvider.credential(id_token);
    const userCredential = await signInWithCredential(auth, credential);

    return {
      id: userCredential.user.uid,
      email: userCredential.user.email || '',
      displayName: userCredential.user.displayName || '',
      photoURL: userCredential.user.photoURL,
    };
  } catch (error: any) {
    console.warn('[GoogleAuth] Sign-in failed:', error.message);
    return null;
  }
}
