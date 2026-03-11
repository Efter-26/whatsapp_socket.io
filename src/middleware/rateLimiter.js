const rateLimit = require('express-rate-limit');
const { config } = require('../config');

const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    error: { message: 'Too many requests, please try again later.' },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { apiLimiter };
