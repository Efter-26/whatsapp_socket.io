const express = require('express');
const messageController = require('../controllers/message.controller');
const { sendMessageValidationRules, validate } = require('../validators/message.validator');

const router = express.Router();

router.post(
  '/send',
  sendMessageValidationRules(),
  validate,
  messageController.sendMessage
);

router.get('/status', messageController.status);

module.exports = router;
