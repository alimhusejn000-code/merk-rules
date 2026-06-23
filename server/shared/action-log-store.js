const { readDocument, writeDocument } = require("./document-store");

const LOGS_FALLBACK = [];
const MAX_LOGS = 400;

async function readActionLogs() {
  return readDocument("action-logs", LOGS_FALLBACK);
}

async function writeActionLogs(logs) {
  return writeDocument("action-logs", logs.slice(0, MAX_LOGS));
}

async function appendActionLog(entry) {
  const logs = await readActionLogs();
  const nextLogs = [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      ...entry
    },
    ...logs
  ].slice(0, MAX_LOGS);

  await writeActionLogs(nextLogs);
  return nextLogs;
}

module.exports = {
  appendActionLog,
  readActionLogs
};
