const { body, validationResult } = require('express-validator');

const PHONE_REGEX = /^[0-9]{10,15}$/;
const MESSAGE_MAX_LENGTH = 4096;

const sendMessageValidationRules = () => [
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(PHONE_REGEX)
    .withMessage('Phone must be 10–15 digits (E.164 without +)'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: MESSAGE_MAX_LENGTH })
    .withMessage(`Message must not exceed ${MESSAGE_MAX_LENGTH} characters`),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const extracted = errors.array().map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({
    success: false,
    error: { message: 'Validation failed', details: extracted },
  });
};

function isValidPhone(phone) {
  if (typeof phone !== 'string') return false;
  return PHONE_REGEX.test(phone.trim());
}

function isValidMessage(message) {
  if (typeof message !== 'string') return false;
  const trimmed = message.trim();
  return trimmed.length > 0 && trimmed.length <= MESSAGE_MAX_LENGTH;
}

module.exports = {
  sendMessageValidationRules,
  validate,
  isValidPhone,
  isValidMessage,
  MESSAGE_MAX_LENGTH,
  PHONE_REGEX,
};
