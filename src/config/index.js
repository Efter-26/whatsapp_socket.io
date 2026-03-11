require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  whatsapp: {
    sessionPath: process.env.WHATSAPP_SESSION_PATH || '.wwebjs_auth',
    clientId: process.env.WHATSAPP_CLIENT_ID || 'default_client',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '30', 10),
  },
  queue: {
    concurrency: parseInt(process.env.MESSAGE_QUEUE_CONCURRENCY || '3', 10),
  },
};

module.exports = { config };
