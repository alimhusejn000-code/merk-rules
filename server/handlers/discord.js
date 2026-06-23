const { requirePermission } = require("../secure-auth");

module.exports = async (req, res) => {
  const session = await requirePermission(req, res, "view_contacts");
  if (!session) {
    return;
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify({
    inviteUrl: "https://discord.gg/cV8xkgBt",
    leaderDiscord: "waldemar111",
    leaderTelegram: "prontogonis_t"
  }));
};
