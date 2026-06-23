const { readSiteSettings } = require("../../server/shared/site-store");

module.exports = async (req, res) => {
  const settings = await readSiteSettings();
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify(settings));
};
