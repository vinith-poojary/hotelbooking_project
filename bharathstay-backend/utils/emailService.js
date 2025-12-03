/**
 * utils/emailService.js
 * Email service for sending password reset emails
 */

const nodemailer = require('nodemailer');

/**
 * Create email transporter
 * For production, use services like SendGrid, AWS SES, or Gmail SMTP
 */
const createTransporter = () => {
  // Check if email credentials are configured
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    // Gmail configuration
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Use App Password, not regular password
      },
    });
  }
  
  // For development: Use Ethereal Email (test email service)
  // This will log the email preview URL instead of actually sending
  return null;
};

/**
 * Send password reset email
 * @param {string} email - User's email address
 * @param {string} resetToken - Password reset token
 * @param {string} userName - User's name (optional)
 */
const sendPasswordResetEmail = async (email, resetToken, userName = 'User') => {
  try {
    const transporter = createTransporter();
    
    // If no transporter (no email config), log error
    if (!transporter) {
      console.log('⚠️ Email service not configured. Reset token NOT sent to user.');
      console.log('📧 To enable email: Configure EMAIL_USER and EMAIL_PASS in .env file');
      return {
        success: false,
        message: 'Email service not configured',
      };
    }

  // HashRouter is used on the frontend, so include "#/" in the link to avoid 404s on direct navigation
  const resetLink = `${process.env.FRONTEND_URL}/#/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"BharathStay" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Reset Your Password - BharathStay',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background-color: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
            .button { display: inline-block; background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
            .warning { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>BharathStay</h1>
            </div>
            <div class="content">
              <h2>Reset Your Password</h2>
              <p>Hi ${userName},</p>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              
              <div style="text-align: center;">
                <a href="${resetLink}" class="button">Reset Password</a>
              </div>
              
              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background-color: #e5e7eb; padding: 10px; border-radius: 3px;">
                ${resetLink}
              </p>
              
              <div class="warning">
                <strong>⚠️ Security Notice:</strong>
                <ul style="margin: 10px 0;">
                  <li>This link will expire in <strong>1 hour</strong></li>
                  <li>If you didn't request this, please ignore this email</li>
                  <li>Never share this link with anyone</li>
                </ul>
              </div>
              
              <p>Need help? Contact us at support@bharathstay.com</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} BharathStay. All rights reserved.</p>
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Hi ${userName},
        
        We received a request to reset your password for your BharathStay account.
        
        Click the link below to reset your password:
        ${resetLink}
        
        This link will expire in 1 hour.
        
        If you didn't request this password reset, please ignore this email.
        
        Best regards,
        BharathStay Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent:', info.messageId);
    
    return {
      success: true,
      message: 'Password reset email sent successfully',
      messageId: info.messageId,
    };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return {
      success: false,
      message: 'Failed to send email',
      error: error.message,
    };
  }
};

module.exports = {
  sendPasswordResetEmail,
};
