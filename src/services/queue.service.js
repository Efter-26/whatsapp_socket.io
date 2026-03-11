const { config } = require('../config');
const logger = require('../logger');

const tasks = [];
let running = 0;
const concurrency = config.queue.concurrency;

async function runNext() {
  if (running >= concurrency || tasks.length === 0) return;
  const { fn, resolve, reject } = tasks.shift();
  running += 1;
  try {
    const result = await fn();
    resolve(result);
  } catch (err) {
    reject(err);
  } finally {
    running -= 1;
    runNext();
  }
}

function addSendMessageTask(fn) {
  return new Promise((resolve, reject) => {
    tasks.push({ fn, resolve, reject });
    runNext();
  });
}

function getQueueStatus() {
  return {
    size: tasks.length,
    pending: running,
  };
}

logger.info({ concurrency }, 'Message queue initialized');

module.exports = {
  addSendMessageTask,
  getQueueStatus,
};
