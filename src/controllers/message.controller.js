const whatsappService = require('../services/whatsapp.service');
const queueService = require('../services/queue.service');
const logger = require('../logger');

async function sendMessage(req, res, next) {
  try {
    if (!whatsappService.isReady()) {
      return res.status(503).json({
        success: false,
        error: { message: 'WhatsApp not ready. Scan QR code to authenticate.' },
      });
    }

    const { phone, message } = req.body;
    const result = await queueService.addSendMessageTask(() =>
      whatsappService.sendMessage(phone, message)
    );

    logger.info({ phone: phone.replace(/\d(?=\d{4})/g, '*'), messageId: result.id }, 'Message sent');
    return res.status(200).json({
      success: true,
      data: {
        messageId: result.id,
        timestamp: result.timestamp,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function status(req, res, next) {
  try {
    const ready = whatsappService.isReady();
    const queue = queueService.getQueueStatus();
    return res.status(200).json({
      success: true,
      data: {
        whatsappReady: ready,
        queue: queue,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  sendMessage,
  status,
};
