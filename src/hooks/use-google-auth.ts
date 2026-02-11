import { useEffect } from 'react';
import { makeRedirectUri, useAuthRequest, ResponseType } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useActivityStore } from '@/src/store/activity-store';

WebBrowser.maybeCompleteAuthSession();

// Google OAuth configuration
const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '';

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

export function useGoogleAuth() {
  const { setGoogleAccessToken, syncWithGoogle } = useActivityStore();

  const [request, response, promptAsync] = useAuthRequest(
    {
      responseType: ResponseType.Token,
      clientId: GOOGLE_CLIENT_ID,
      scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
      redirectUri: makeRedirectUri({
        scheme: 'ai-pda-mobile',
      }),
    },
    discovery
  );

  useEffect(() => {
    if (response?.type === 'success') {
      const { access_token } = response.params;
      setGoogleAccessToken(access_token);
      
      // Automatically sync after successful auth
      syncWithGoogle();
    }
  }, [response, setGoogleAccessToken, syncWithGoogle]);

  const signInWithGoogle = async () => {
    try {
      await promptAsync();
    } catch (error) {
      console.error('Google sign-in error:', error);
    }
  };

  const signOutFromGoogle = async () => {
    const { googleAccessToken } = useActivityStore.getState();
    
    if (googleAccessToken) {
      try {
        // Revoke token
        await fetch('https://oauth2.googleapis.com/revoke', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: `token=${googleAccessToken}`,
        });
      } catch (error) {
        console.error('Failed to revoke token:', error);
      }
    }
    
    await setGoogleAccessToken(null);
  };

  return {
    signInWithGoogle,
    signOutFromGoogle,
    isReady: !!request,
  };
}
