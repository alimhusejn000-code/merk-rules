const { readActionLogs } = require("../../server/shared/action-log-store");
const { requirePermission } = require("../../server/secure-auth");

module.exports = async (req, res) => {
  const session = await requirePermission(req, res, "manage_site");
  if (!session) {
    return;
  }

  const logs = await readActionLogs();
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify({
    logs: logs.slice(0, 80)
  }));
};
