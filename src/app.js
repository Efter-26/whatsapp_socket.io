const express = require('express');
const cors = require('cors');
const { config } = require('./config');
const logger = require('./logger');
const { errorHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const messageRoutes = require('./routes/message.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/demo', express.static('public'));
app.use(express.urlencoded({ extended: true }));

app.use('/api/messages', apiLimiter, messageRoutes);

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'whatsapp-api-backend' });
});

app.get('/', (req, res) => {
  res.redirect(302, '/demo/');
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: { message: 'Not found' } });
});
app.use(errorHandler);

module.exports = app;
