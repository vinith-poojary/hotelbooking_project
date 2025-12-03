/**
 * utils/validators.js
 * Input validation utilities
 */

const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const validatePhoneNumber = (phone) => {
  const re = /^[0-9]{10,}$/;
  return re.test(phone);
};

const validateDate = (date) => {
  return !isNaN(Date.parse(date));
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhoneNumber,
  validateDate
};
