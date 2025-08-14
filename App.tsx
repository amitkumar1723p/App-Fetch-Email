// GoogleLogin.js
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import React, { useEffect, useState } from 'react';
import { Alert, Button, Text, View } from 'react-native';

export default function GoogleLogin() {
  // State to hold current logged in user info
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Configure Google Signin on component mount
    GoogleSignin.configure({
      webClientId:
        '481307263692-072kadd63s5c6ced7tnjc4jn6sf4n5i4.apps.googleusercontent.com',
      offlineAccess: false, // Don't request offline access token (refresh token)
    });

    // Subscribe to Firebase auth state changes
    const subscriber = auth().onAuthStateChanged(userInfo => {
      setUser(userInfo); // Update user state when login/logout happens
    });

    return subscriber; // Unsubscribe on component unmount
  }, []);

  // Function to handle Google Sign-In button press
  const signInWithGoogle = async () => {
    try {
      // Check if Google Play Services are available (Android only)
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      // Get current signed in user (if any)
      const userInfo = await GoogleSignin.getCurrentUser();
      console.log(userInfo, 'userInfo');

      // If already signed in, sign out first to allow fresh login
      if (userInfo) {
        await GoogleSignin.signOut();
      }

      // Trigger Google Sign-In flow
      const { type, data } = await GoogleSignin.signIn();
      console.log(data, 'data');
      console.log(type, 'type');

      // If sign-in fails or user cancels
      if (type !== 'success') {
        Alert.alert('Error', 'Google sign-in failed');
        return;
      }

      // Destructure tokens from sign-in response
      const { idToken, accessToken } = data;

      // Create Firebase credential with Google ID token
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);

      // Sign in to Firebase with Google credentials
      const userCredential = await auth().signInWithCredential(
        googleCredential,
      );

      // Show welcome alert with user's name/email
      Alert.alert(
        'Login Success',
        `Welcome ${userCredential.user.displayName || 'User'}`,
      );
    } catch (error) {
      // Catch and log any error during sign-in
      console.error('Google Sign-In Error:', error);
      Alert.alert('Error', error?.message || 'Something went wrong');
    }
  };

  // Function to handle logout button press
  const logout = async () => {
    try {
      // Sign out from Firebase auth
      await auth().signOut();

      // Also sign out from Google Sign-In
      await GoogleSignin.signOut();

      // Reset user state
      setUser(null);

      Alert.alert('Logout Success', 'You have been logged out');
    } catch (error) {
      // Catch and log any error during logout
      console.error('Logout Error:', error);
      Alert.alert('Error', 'Failed to logout');
    }
  };

  // UI render
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center', // Center vertically
        alignItems: 'center', // Center horizontally
        padding: 20,
      }}
    >
      {/* Show welcome messaErroe and logout button if logged in */}
      {user ? (
        <>
          <Text style={{ fontSize: 18, marginBottom: 20 }}>
            Welcome, {user.displayName || user.email}
          </Text>
          <Button title="Logout" onPress={logout} />
        </>
      ) : (
        // Show Google Sign-In button if not logged in
        <Button title="Sign In with Google" onPress={signInWithGoogle} />
      )}
    </View>
  );
}
