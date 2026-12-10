import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

export const GOOGLE_WEB_CLIENT_ID = '758355118108-gh7c0hs04v4tgsi2lf1p055sgj722mvq.apps.googleusercontent.com';

let isConfigured = false;

export const configureGoogleSignIn = (webClientId?: string) => {
  if (isConfigured) return;
  const clientId = webClientId || GOOGLE_WEB_CLIENT_ID;
  try {
    console.log('[GoogleAuth] Configuring with webClientId:', clientId);
    GoogleSignin.configure({
      webClientId: clientId,
      offlineAccess: false,
    });
    isConfigured = true;
    console.log('[GoogleAuth] Configuration successful');
  } catch (err) {
    console.error('[GoogleAuth] Configure error:', err);
  }
};

export const signOutGoogle = async (): Promise<void> => {
  try {
    configureGoogleSignIn();
    if (GoogleSignin.hasPreviousSignIn()) {
      await GoogleSignin.signOut();
    }
  } catch (err) {
    console.warn('[GoogleAuth] signOut warning:', err);
  }
};

export const promptGoogleSignIn = async (): Promise<string> => {
  // Reset config to ensure fresh configuration
  isConfigured = false;
  configureGoogleSignIn();
  try {
    console.log('[GoogleAuth] Checking Play Services...');
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    // Clear any cached Google session so Android always shows the account chooser
    try {
      await GoogleSignin.signOut();
    } catch {
      // Ignore if not previously signed in
    }

    console.log('[GoogleAuth] Play Services OK. Starting signIn...');
    const response = await GoogleSignin.signIn();
    if (response.type === 'cancelled') {
      throw new Error('Google sign-in was cancelled.');
    }
    console.log('[GoogleAuth] signIn response type:', response?.type);
    console.log('[GoogleAuth] signIn response data keys:', response?.data ? Object.keys(response.data) : 'no data');
    const idToken = response.data?.idToken;
    if (!idToken) {
      const errMsg = `No ID token received. Response type: ${response?.type}, data: ${JSON.stringify(response?.data)}`;
      console.error('[GoogleAuth]', errMsg);
      throw new Error(errMsg);
    }
    console.log('[GoogleAuth] Got idToken (first 20 chars):', idToken.substring(0, 20));
    return idToken;
  } catch (error: any) {
    console.error('[GoogleAuth] Error:', JSON.stringify({
      code: error.code,
      message: error.message,
      name: error.name,
    }));
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new Error('Google sign-in was cancelled.');
    } else if (error.code === statusCodes.IN_PROGRESS) {
      throw new Error('Google sign-in is already in progress.');
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Google Play Services is not available or outdated.');
    } else if (error.code === '10' || error.code === 10) {
      throw new Error('DEVELOPER_ERROR: Check that your SHA-1 fingerprint and package name match in Google Cloud Console. Also ensure you created both Android and Web OAuth clients.');
    } else {
      throw new Error(`Google Sign-In error (code: ${error.code}): ${error.message}`);
    }
  }
};
