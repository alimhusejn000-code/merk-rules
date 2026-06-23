const { requirePermission } = require("../secure-auth");

module.exports = async (req, res) => {
  const session = await requirePermission(req, res, "view_online");
  if (!session) {
    return;
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify({
    sheetUrl: "https://docs.google.com/spreadsheets/d/1VJX75QYGQeRI-AbMLovH1AFyTX7RSM3AevbWRVZf824/edit?usp=sharing&rm=minimal",
    directUrl: "https://docs.google.com/spreadsheets/d/1VJX75QYGQeRI-AbMLovH1AFyTX7RSM3AevbWRVZf824/edit?usp=sharing"
  }));
};
