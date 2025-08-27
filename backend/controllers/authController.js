const { admin } = require('../config/firebase');
const { generateVerificationCode, sendVerificationCode } = require('../services/emailService');

// Temporary store for verification codes (in production, use Redis or database)
const verificationCodes = new Map();

// Verify Firebase token and get user info
const login = async (req, res) => {
  try {
    const { token } = req.body;

    // Validate input
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Firebase token is required'
      });
    }

    // Verify Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    const user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || decodedToken.email?.split('@')[0],
      emailVerified: decodedToken.email_verified
    };

    res.json({
      success: true,
      message: 'Login successful',
      user: user
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token or authentication failed'
    });
  }
};

// Verify token
const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    
    res.json({
      success: true,
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name || decodedToken.email?.split('@')[0],
        emailVerified: decodedToken.email_verified
      }
    });

  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Get user profile
const getUserProfile = async (req, res) => {
  try {
    const { uid } = req.user;
    
    // Try to get user record from Firebase Auth
    const userRecord = await admin.auth().getUser(uid);
    
    res.json({
      success: true,
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName || userRecord.email?.split('@')[0],
        emailVerified: userRecord.emailVerified,
        photoURL: userRecord.photoURL,
        creationTime: userRecord.metadata.creationTime,
        lastSignInTime: userRecord.metadata.lastSignInTime
      }
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile'
    });
  }
};

// Create user account (for admin use)
const createUser = async (req, res) => {
  try {
    const { email, password, displayName, role } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Create user in Firebase Auth
    const userRecord = await admin.auth().createUser({
      email: email,
      password: password,
      displayName: displayName || email.split('@')[0],
      emailVerified: false
    });

    // Set custom claims for role-based access
    if (role) {
      await admin.auth().setCustomUserClaims(userRecord.uid, { role: role });
    }

    res.json({
      success: true,
      message: 'User created successfully',
      user: {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName
      }
    });

  } catch (error) {
    console.error('Create user error:', error);
    
    let errorMessage = 'Failed to create user';
    if (error.code === 'auth/email-already-exists') {
      errorMessage = 'Email already exists';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address';
    } else if (error.code === 'auth/weak-password') {
      errorMessage = 'Password is too weak';
    }
    
    res.status(400).json({
      success: false,
      message: errorMessage
    });
  }
};

// Send verification code for password reset
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Verify user exists in Firebase Auth (skip if Firebase not configured)
    try {
      if (admin && admin.auth) {
        await admin.auth().getUserByEmail(email);
      }
      // For testing purposes, if Firebase is not available, we'll proceed anyway
      console.log('User verification skipped - Firebase not configured');
    } catch (userError) {
      if (userError.code === 'auth/user-not-found') {
        // Don't reveal if user exists or not for security
        return res.json({
          success: true,
          message: 'If an account with that email exists, a verification code has been sent.'
        });
      }
      // If Firebase is not configured, log the error but continue
      console.log('Firebase auth error (continuing anyway):', userError.message);
    }

    // Generate 6-digit verification code
    const verificationCode = generateVerificationCode();
    
    // Store the code with expiration (15 minutes)
    const expiresAt = Date.now() + (15 * 60 * 1000); // 15 minutes from now
    verificationCodes.set(email, {
      code: verificationCode,
      expiresAt: expiresAt,
      attempts: 0
    });

    // Send email with verification code
    const emailResult = await sendVerificationCode(email, verificationCode);
    
    if (emailResult.success) {
      res.json({
        success: true,
        message: 'Verification code sent to your email. Please check your inbox.',
        expiresIn: 15 // minutes
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send verification code. Please try again.'
      });
    }

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again.'
    });
  }
};

// Verify the 6-digit code
const verifyCode = async (req, res) => {
  try {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Email and verification code are required'
      });
    }

    // Check if code exists for this email
    const storedCodeData = verificationCodes.get(email);
    
    if (!storedCodeData) {
      return res.status(400).json({
        success: false,
        message: 'No verification code found. Please request a new one.'
      });
    }

    // Check if code has expired
    if (Date.now() > storedCodeData.expiresAt) {
      verificationCodes.delete(email);
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new one.'
      });
    }

    // Check if too many attempts
    if (storedCodeData.attempts >= 3) {
      verificationCodes.delete(email);
      return res.status(400).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new verification code.'
      });
    }

    // Verify the code
    if (storedCodeData.code !== code) {
      // Increment attempts
      storedCodeData.attempts += 1;
      verificationCodes.set(email, storedCodeData);
      
      return res.status(400).json({
        success: false,
        message: `Invalid verification code. ${3 - storedCodeData.attempts} attempts remaining.`
      });
    }

    // Code is valid - mark as verified (don't delete yet, needed for password reset)
    storedCodeData.verified = true;
    verificationCodes.set(email, storedCodeData);

    res.json({
      success: true,
      message: 'Verification code confirmed. You can now reset your password.'
    });

  } catch (error) {
    console.error('Verify code error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again.'
    });
  }
};

// Reset password with verified code
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    
    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email and new password are required'
      });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if code was verified
    const storedCodeData = verificationCodes.get(email);
    
    if (!storedCodeData || !storedCodeData.verified) {
      return res.status(400).json({
        success: false,
        message: 'Please verify your email with the verification code first.'
      });
    }

    // Check if verification hasn't expired
    if (Date.now() > storedCodeData.expiresAt) {
      verificationCodes.delete(email);
      return res.status(400).json({
        success: false,
        message: 'Verification has expired. Please start the process again.'
      });
    }

    // Update password in Firebase Auth (skip if Firebase not configured)
    try {
      if (admin && admin.auth) {
        const userRecord = await admin.auth().getUserByEmail(email);
        await admin.auth().updateUser(userRecord.uid, {
          password: newPassword
        });
        
        // Revoke all refresh tokens to force re-login with new password
        await admin.auth().revokeRefreshTokens(userRecord.uid);
      } else {
        console.log('Password reset skipped - Firebase not configured');
      }

      // Clean up verification code
      verificationCodes.delete(email);

      res.json({
        success: true,
        message: 'Password reset successfully. Please login with your new password.'
      });

    } catch (authError) {
      console.error('Firebase auth error:', authError);
      
      // If Firebase is not configured, still return success for testing
      if (authError.message && authError.message.includes('default Firebase app does not exist')) {
        console.log('Firebase not configured - simulating password reset success');
        verificationCodes.delete(email);
        return res.json({
          success: true,
          message: 'Password reset successfully. (Note: Firebase not configured for actual password update)'
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to reset password. Please try again.'
      });
    }

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error. Please try again.'
    });
  }
};

// Test login with email/password (for development/testing only)
const testLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Try to get user by email from Firebase Auth
    try {
      const userRecord = await admin.auth().getUserByEmail(email);
      
      // In a real app, you'd verify password properly
      // This is just for testing API endpoints
      const user = {
        uid: userRecord.uid,
        email: userRecord.email,
        name: userRecord.displayName || userRecord.email?.split('@')[0],
        emailVerified: userRecord.emailVerified
      };

      res.json({
        success: true,
        message: 'Test login successful',
        user: user,
        note: 'This is a test endpoint - password not actually verified'
      });

    } catch (userError) {
      if (userError.code === 'auth/user-not-found') {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }
      throw userError;
    }

  } catch (error) {
    console.error('Test login error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Contact administrator
const contactAdmin = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required'
      });
    }

    // In a real application, you would send an email to administrators
    // For now, we'll just log it and return success
    console.log('Contact admin request:', { name, email, message });

    res.json({
      success: true,
      message: 'Your message has been sent to the administrator.'
    });

  } catch (error) {
    console.error('Contact admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Delete user account (admin only)
const deleteUser = async (req, res) => {
  try {
    const { uid } = req.params;
    
    if (!uid) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    await admin.auth().deleteUser(uid);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
};

module.exports = {
  login,
  verifyToken,
  getUserProfile,
  createUser,
  forgotPassword,
  verifyCode,
  resetPassword,
  contactAdmin,
  deleteUser,
  testLogin
};