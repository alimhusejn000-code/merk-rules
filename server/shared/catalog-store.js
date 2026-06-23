const { getStorageMeta, readDocument, writeDocument } = require("./document-store");

const FALLBACK = {
  meta: {
    eyebrow: "SYNDICATE MARKET",
    title: "\u0422\u043e\u0440\u0433\u043e\u0432\u0430 \u0432\u0438\u0442\u0440\u0438\u043d\u0430",
    lead: "\u041a\u0430\u0442\u0430\u043b\u043e\u0433 \u0442\u0438\u043c\u0447\u0430\u0441\u043e\u0432\u043e \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u043d\u0438\u0439.",
    updatedLabel: "\u041d\u0435\u043c\u0430\u0454 \u0434\u0430\u043d\u0438\u0445"
  },
  summary: [],
  sections: [],
  items: [],
  contacts: {
    title: "\u041a\u043e\u043d\u0442\u0430\u043a\u0442",
    lines: []
  },
  updatedAt: null
};

async function readCatalog() {
  return readDocument("catalog", FALLBACK);
}

async function writeCatalog(catalog) {
  const payload = {
    ...catalog,
    updatedAt: new Date().toISOString()
  };

  return writeDocument("catalog", payload);
}

async function getVisibleCatalog() {
  const catalog = await readCatalog();
  return {
    ...catalog,
    items: (catalog.items || []).filter((item) => item.visible !== false)
  };
}

module.exports = {
  FALLBACK,
  getStorageMeta,
  readCatalog,
  writeCatalog,
  getVisibleCatalog
};