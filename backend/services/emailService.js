const nodemailer = require('nodemailer');

// Email configuration for medisyncx@gmail.com
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: 'medisyncx@gmail.com',
      pass: process.env.EMAIL_PASSWORD || 'your-app-specific-password', // Use app-specific password
    },
  });
};

// Generate 6-digit verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification code email
const sendVerificationCode = async (email, code) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: {
        name: 'MediSyncX Hospital Management',
        address: 'medisyncx@gmail.com'
      },
      to: email,
      subject: 'Password Reset Verification Code - MediSyncX',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f8fafc;">
          <div style="background-color: white; border-radius: 10px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0; font-size: 28px;">🏥 MediSyncX</h1>
              <p style="color: #64748b; margin: 5px 0 0 0;">Hospital Management System</p>
            </div>
            
            <h2 style="color: #1e293b; margin-bottom: 20px;">Password Reset Request</h2>
            
            <p style="color: #475569; line-height: 1.6; margin-bottom: 25px;">
              You requested to reset your password for your MediSyncX account. Please use the verification code below to complete the password reset process:
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <div style="background-color: #f1f5f9; border: 2px dashed #2563eb; border-radius: 10px; padding: 20px; display: inline-block;">
                <p style="color: #64748b; margin: 0 0 10px 0; font-size: 14px;">Your Verification Code:</p>
                <h1 style="color: #2563eb; margin: 0; font-size: 36px; font-weight: bold; letter-spacing: 8px; font-family: 'Courier New', monospace;">${code}</h1>
              </div>
            </div>
            
            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 25px 0; border-radius: 5px;">
              <p style="color: #92400e; margin: 0; font-size: 14px;">
                <strong>Important:</strong> This code will expire in 15 minutes for security purposes.
              </p>
            </div>
            
            <p style="color: #475569; line-height: 1.6; margin-bottom: 20px;">
              If you didn't request this password reset, please ignore this email and your password will remain unchanged.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
            
            <div style="text-align: center; margin-top: 25px;">
              <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                This email was sent by MediSyncX Hospital Management System<br>
                If you have any questions, please contact your system administrator.
              </p>
            </div>
          </div>
        </div>
      `,
      text: `
        MediSyncX Hospital Management System
        
        Password Reset Request
        
        You requested to reset your password for your MediSyncX account.
        
        Your verification code is: ${code}
        
        This code will expire in 15 minutes.
        
        If you didn't request this password reset, please ignore this email.
        
        ---
        MediSyncX Hospital Management System
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  generateVerificationCode,
  sendVerificationCode,
};