const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { validateEmail, validatePassword } = require('../utils/validators');
const { sendPasswordResetEmail } = require('../utils/emailService');

exports.register = (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!validateEmail(email)) {
      return res.status(400).json({ status: 'ERROR', message: 'Invalid email' });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({ status: 'ERROR', message: 'Password must be at least 6 characters' });
    }
    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = uuidv4();

    pool.query(
      'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
      [userId, name, email, hashedPassword],
      (err, results) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ status: 'ERROR', message: 'Email already registered' });
          }
          return next(err);
        }
        const token = jwt.sign(
          { id: userId, email },
          process.env.JWT_SECRET || 'your_secret_key',
          { expiresIn: process.env.JWT_EXPIRY || '7d' }
        );
        res.status(201).json({
          status: 'SUCCESS',
          message: 'User registered successfully',
          token,
          user: { id: userId, name, email }
        });
      }
    );
  } catch (error) {
    next(error);
  }
};

exports.login = (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: 'ERROR', message: 'Email and password required' });
    }
    pool.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
      if (err) return next(err);
      if (results.length === 0) {
        return res.status(401).json({ status: 'ERROR', message: 'Email or password incorrect' });
      }
      const user = results[0];
      const passwordValid = bcrypt.compareSync(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ status: 'ERROR', message: 'Email or password incorrect' });
      }
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET || 'your_secret_key',
        { expiresIn: process.env.JWT_EXPIRY || '7d' }
      );
      res.status(200).json({
        status: 'SUCCESS',
        message: 'Login successful',
        token,
        currentUser: { id: user.id, name: user.name, email: user.email, role: user.role, isAdmin: user.isAdmin }
      });
    });
  } catch (error) {
    next(error);
  }
};

exports.getCurrentUser = (req, res, next) => {
  try {
    pool.query('SELECT id, name, email, role, isAdmin FROM users WHERE id = ?', [req.user.id], (err, results) => {
      if (err) return next(err);
      if (results.length === 0) {
        return res.status(404).json({ status: 'ERROR', message: 'User not found' });
      }
      res.status(200).json({ status: 'SUCCESS', currentUser: results[0] });
    });
  } catch (error) {
    next(error);
  }
};

// Delete current user and related data (favorites, reviews, bookings)
exports.deleteAccount = (req, res, next) => {
  try {
    const userId = req.user.id;

    // Delete in order that avoids FK issues (if any)
    const steps = [
      ['DELETE FROM favorites WHERE userId = ?', [userId]],
      ['DELETE FROM reviews WHERE userId = ?', [userId]],
      ['DELETE FROM bookings WHERE userId = ?', [userId]],
      ['DELETE FROM users WHERE id = ?', [userId]],
    ];

    const runStep = (index) => {
      if (index >= steps.length) {
        return res.status(200).json({ status: 'SUCCESS', message: 'Account deleted' });
      }
      const [sql, params] = steps[index];
      pool.query(sql, params, (err) => {
        if (err) return next(err);
        runStep(index + 1);
      });
    };

    runStep(0);
  } catch (error) {
    next(error);
  }
};

// Request password reset - generates token and sends email
exports.requestPasswordReset = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    if (!validateEmail(email)) {
      return res.status(400).json({ status: 'ERROR', message: 'Invalid email' });
    }

    // Check if user exists
    pool.query('SELECT id, name, email FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) return next(err);
      
      // Always return success even if email not found (security best practice)
      if (results.length === 0) {
        return res.status(200).json({ 
          status: 'SUCCESS', 
          message: 'If that email exists, a reset link has been sent',
        });
      }

      const user = results[0];
      const resetId = uuidv4();
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 3600000); // 1 hour from now

      // Store reset token in database
      pool.query(
        'INSERT INTO password_reset_tokens (id, userId, token, expiresAt) VALUES (?, ?, ?, ?)',
        [resetId, user.id, resetToken, expiresAt],
        async (err) => {
          if (err) return next(err);
          
          // Send password reset email
          const emailResult = await sendPasswordResetEmail(user.email, resetToken, user.name);
          
          // Always return success for security (don't reveal if email exists)
          // In production, never return the token in the response
          res.status(200).json({
            status: 'SUCCESS',
            message: 'If that email exists, a password reset link has been sent',
          });
        }
      );
    });
  } catch (error) {
    next(error);
  }
};

// Reset password using token
exports.resetPassword = (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ status: 'ERROR', message: 'Token and new password required' });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({ status: 'ERROR', message: 'Password must be at least 6 characters' });
    }

    // Find valid, unused token that hasn't expired
    pool.query(
      'SELECT * FROM password_reset_tokens WHERE token = ? AND used = FALSE AND expiresAt > NOW()',
      [token],
      (err, results) => {
        if (err) return next(err);
        
        if (results.length === 0) {
          return res.status(400).json({ status: 'ERROR', message: 'Invalid or expired reset token' });
        }

        const resetRecord = results[0];
        const hashedPassword = bcrypt.hashSync(newPassword, 10);

        // Update password
        pool.query(
          'UPDATE users SET password = ? WHERE id = ?',
          [hashedPassword, resetRecord.userId],
          (err) => {
            if (err) return next(err);

            // Mark token as used
            pool.query(
              'UPDATE password_reset_tokens SET used = TRUE WHERE id = ?',
              [resetRecord.id],
              (err) => {
                if (err) return next(err);

                res.status(200).json({
                  status: 'SUCCESS',
                  message: 'Password reset successful'
                });
              }
            );
          }
        );
      }
    );
  } catch (error) {
    next(error);
  }
};

