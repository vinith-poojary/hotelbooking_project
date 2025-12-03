# Email Configuration Guide for BharathStay

## Setting Up Gmail for Password Reset Emails

To enable actual email sending for password reset functionality, follow these steps:

### Option 1: Gmail with App Password (Recommended)

1. **Enable 2-Factor Authentication on your Gmail account**
   - Go to: https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate an App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "BharathStay Backend"
   - Copy the 16-character password

3. **Update .env file**
   ```env
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx  (the 16-char app password)
   ```

4. **Restart the backend server**
   ```bash
   cd bharathstay-backend
   node server.js
   ```

### Option 2: Use Your Current Gmail Account

**Quick Setup:**
1. Open `.env` file in `bharathstay-backend` folder
2. Replace these lines:
   ```env
   EMAIL_USER=Vishaldevadiga238@gmail.com
   EMAIL_PASS=your-app-password-here
   ```
3. Generate App Password (see steps above)
4. Restart server

### Option 3: Other Email Services

#### SendGrid (Professional)
```env
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your-api-key
```

#### AWS SES (Scalable)
```env
EMAIL_SERVICE=aws-ses
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
```

## Testing

1. **With Email Configured:**
   - User receives actual email with reset link
   - Click link to reset password

2. **Without Email Configured (Development Mode):**
   - Backend returns reset token in API response
   - Frontend displays token for manual testing
   - Use token to reset password

## Security Notes

- **Never commit .env file** - It's already in .gitignore
- **App Passwords are safer** than regular passwords
- **Tokens expire in 1 hour** for security
- **One-time use only** - Cannot reuse token

## Current Status

✅ Email service code implemented
✅ Beautiful HTML email templates ready
✅ Fallback to token display for development
⚠️ Requires Gmail App Password configuration

## Need Help?

If you encounter issues:
1. Check Gmail security settings
2. Verify 2FA is enabled
3. Regenerate App Password if needed
4. Check server console for email errors
