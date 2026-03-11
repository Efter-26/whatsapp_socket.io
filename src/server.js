const http = require('http');
const app = require('./app');
const { config } = require('./config');
const logger = require('./logger');
const socketService = require('./socket/socket.service');
const whatsappService = require('./services/whatsapp.service');

// Keep server up when Puppeteer/WhatsApp throws (e.g. "Execution context was destroyed" after auth on Windows)
function handleUncaught(err) {
  const msg = err && err.message || String(err);
  const isPuppeteerContext = /Execution context was destroyed|navigation/i.test(msg);
  logger.error({ err, isPuppeteerContext }, 'Uncaught exception');
  if (isPuppeteerContext) {
    whatsappService.clearClient();
    logger.info('Re-initializing WhatsApp client in 5s after context error');
    setTimeout(() => {
      whatsappService.init().catch((e) => logger.error({ err: e }, 'WhatsApp re-init failed'));
    }, 5000);
  }
}
function handleRejection(reason, promise) {
  logger.error({ reason, promise }, 'Unhandled rejection');
}

process.on('uncaughtException', handleUncaught);
process.on('unhandledRejection', handleRejection);

const server = http.createServer(app);

socketService.attach(server);

server.listen(config.port, () => {
  logger.info({ port: config.port }, 'Server listening');
  whatsappService.init().catch((err) => {
    logger.error({ err }, 'WhatsApp init failed');
  });
});
