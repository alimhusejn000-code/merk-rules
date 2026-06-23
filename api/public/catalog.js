const { getVisibleCatalog } = require("../../server/shared/catalog-store");

module.exports = async (req, res) => {
  try {
    const catalog = await getVisibleCatalog();
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify(catalog));
  } catch {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 500;
    res.end(JSON.stringify({ error: "Catalog unavailable" }));
  }
};
