// src/firebase/auth.js
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    sendPasswordResetEmail,
    onAuthStateChanged
  } from "firebase/auth";
  import { auth } from "./config";   // ✅ import from config.js
  
  export const createUser = async (email, password) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return {
        success: true,
        user: {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          photoURL: userCredential.user.photoURL,
          emailVerified: userCredential.user.emailVerified
        },
        message: 'User created successfully'
      };
    } catch (error) {
      console.error('Create user error:', error);
      return {
        success: false,
        message: error.message,
        code: error.code
      };
    }
  };

  export const createUserForStaff = async (email, password) => {
    try {
      console.log('🔐 Creating user account for:', email);
      console.log('🔐 Password length:', password ? password.length : 0);
      
      // Validate inputs first
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }
      
      // Try to create user with the main auth instance first (simpler approach)
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.log('✅ User created successfully:', userCredential.user.uid);
      
      return {
        success: true,
        user: {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          photoURL: userCredential.user.photoURL,
          emailVerified: userCredential.user.emailVerified
        },
        message: 'Staff user created successfully'
      };
    } catch (error) {
      console.error('❌ Create staff user error:', {
        code: error.code,
        message: error.message,
        email: email,
        passwordProvided: !!password
      });
      
      let errorMessage = 'Failed to create user account';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already registered. Please use a different email.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use at least 6 characters';
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Email/password accounts are not enabled in Firebase Console';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many requests. Please try again later';
      } else if (error.message) {
        errorMessage = `Authentication error: ${error.message}`;
      }
      
      return {
        success: false,
        message: errorMessage,
        code: error.code,
        originalError: error.message
      };
    }
  };
  
  export const signInUser = async (email, password) => {
    try {
      console.log('🔐 Attempting Firebase sign-in for:', email);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ Firebase sign-in successful');
      return {
        success: true,
        user: {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          photoURL: userCredential.user.photoURL,
          emailVerified: userCredential.user.emailVerified
        },
        message: 'Login successful'
      };
    } catch (error) {
      console.error('❌ Sign in error:', error);
      let errorMessage = 'Login failed';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. If you recently reset your password, please wait a moment and try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password. If you recently reset your password, please wait a moment and try again.';
      }
      
      return {
        success: false,
        message: errorMessage,
        code: error.code
      };
    }
  };
  
  export const signOutUser = async () => {
    try {
      await signOut(auth);
      return {
        success: true,
        message: 'Logout successful'
      };
    } catch (error) {
      console.error('Sign out error:', error);
      return {
        success: false,
        message: 'Logout failed'
      };
    }
  };
  
  export const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return {
        success: true,
        message: 'Password reset email sent successfully'
      };
    } catch (error) {
      console.error('Password reset error:', error);
      let errorMessage = 'Password reset failed';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  };

  export const onAuthStateChange = (callback) => {
    return onAuthStateChanged(auth, callback);
  };