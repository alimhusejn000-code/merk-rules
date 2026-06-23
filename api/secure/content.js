const onlineHandler = require("../../server/handlers/online");
const materialsHandler = require("../../server/handlers/materials");
const discordHandler = require("../../server/handlers/discord");

const HANDLERS = {
  online: onlineHandler,
  materials: materialsHandler,
  discord: discordHandler
};

module.exports = async (req, res) => {
  const requestUrl = new URL(req.url, "http://localhost");
  const kind = requestUrl.searchParams.get("kind");
  const handler = HANDLERS[kind];

  if (!handler) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Unknown secure content block." }));
    return;
  }

  return handler(req, res);
};
