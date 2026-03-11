const { Client, LocalAuth } = require('whatsapp-web.js');
const { config } = require('../config');
const logger = require('../logger');

let client = null;
let clientReady = false; // true only after 'ready' event (Store/getChat available)
let qrCallback = null;
let readyCallback = null;
let authenticatedCallback = null;

function setQrCallback(cb) {
  qrCallback = cb;
}

function setReadyCallback(cb) {
  readyCallback = cb;
}

function setAuthenticatedCallback(cb) {
  authenticatedCallback = cb;
}

function getClient() {
  return client;
}

function isReady() {
  return client !== null && clientReady;
}

function clearClient() {
  client = null;
  clientReady = false;
}

function init() {
  if (client) {
    logger.warn('WhatsApp client already initialized');
    return Promise.resolve(client);
  }

  clientReady = false;
  client = new Client({
    authStrategy: new LocalAuth({
      dataPath: config.whatsapp.sessionPath,
      clientId: config.whatsapp.clientId,
    }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    },
  });

  client.on('qr', (qr) => {
    logger.info('QR code received');
    if (typeof qrCallback === 'function') qrCallback(qr);
  });

  client.on('ready', () => {
    clientReady = true;
    logger.info('WhatsApp client is ready');
    if (typeof readyCallback === 'function') readyCallback();
  });

  client.on('authenticated', () => {
    logger.info('WhatsApp authenticated');
    if (typeof authenticatedCallback === 'function') authenticatedCallback();
  });

  client.on('auth_failure', (msg) => {
    logger.error({ msg }, 'WhatsApp auth failure');
  });

  client.on('disconnected', (reason) => {
    logger.warn({ reason }, 'WhatsApp disconnected');
    client = null;
    clientReady = false;
    const delayMs = 5000;
    logger.info({ delayMs }, 'Reconnecting WhatsApp client');
    setTimeout(() => init().catch((err) => logger.error({ err }, 'Reconnection failed')), delayMs);
  });

  return client.initialize().then(() => client);
}

async function sendMessage(phone, message) {
  if (!client) throw new Error('WhatsApp client not initialized');
  if (!clientReady) throw new Error('WhatsApp not ready. Scan QR code to authenticate.');
  const chatId = phone.includes('@c.us') ? phone : `${phone.replace(/\D/g, '')}@c.us`;
  const sent = await client.sendMessage(chatId, message);
  return { id: sent.id._serialized, timestamp: sent.timestamp };
}

module.exports = {
  init,
  getClient,
  isReady,
  setQrCallback,
  setReadyCallback,
  setAuthenticatedCallback,
  sendMessage,
  clearClient,
};
