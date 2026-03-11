const QRCode = require('qrcode');
const logger = require('../logger');
const whatsappService = require('../services/whatsapp.service');

let io = null;

function attach(server) {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: { origin: '*' },
    path: '/socket.io',
  });

  whatsappService.setQrCallback((qrString) => {
    if (!io) return;
    QRCode.toDataURL(qrString, (err, dataUrl) => {
      if (err) {
        logger.warn({ err }, 'QR to image failed');
        io.emit('qr', { qr: qrString });
      } else {
        io.emit('qr', { qr: dataUrl });
      }
    });
  });

  const emitLinked = () => { if (io) io.emit('ready'); };
  whatsappService.setReadyCallback(emitLinked);
  whatsappService.setAuthenticatedCallback(emitLinked);

  io.on('connection', (socket) => {
    logger.debug({ socketId: socket.id }, 'Socket client connected');
    socket.emit('status', { ready: whatsappService.isReady() });
    socket.on('disconnect', () => {
      logger.debug({ socketId: socket.id }, 'Socket client disconnected');
    });
  });

  logger.info('Socket.IO attached to server');
  return io;
}

function getIo() {
  return io;
}

module.exports = {
  attach,
  getIo,
};
