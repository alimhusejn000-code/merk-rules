const { appendActionLog } = require("../../server/shared/action-log-store");
const { requireAuth } = require("../../server/secure-auth");
const { getStorageMeta, readCatalog, writeCatalog } = require("../../server/shared/catalog-store");

function canManageCatalog(user) {
  const permissions = user?.permissions || [];
  return permissions.includes("manage_prices") || permissions.includes("manage_site") || permissions.includes("manage_bandit_prices");
}

module.exports = async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) {
    return;
  }

  if (req.method === "GET") {
    if (!canManageCatalog(session.user)) {
      res.statusCode = 403;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "\u041d\u0435\u0434\u043e\u0441\u0442\u0430\u0442\u043d\u044c\u043e \u043f\u0440\u0430\u0432 \u0434\u043b\u044f \u043f\u0435\u0440\u0435\u0433\u043b\u044f\u0434\u0443 \u0430\u0434\u043c\u0456\u043d-\u043a\u0430\u0442\u0430\u043b\u043e\u0433\u0443." }));
      return;
    }

    const storage = getStorageMeta();
    const catalog = await readCatalog();

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify({
      user: session.user,
      capabilities: {
        canManageCatalog: canManageCatalog(session.user),
        canManageSite: (session.user?.permissions || []).includes("manage_site"),
        canManageUsers: (session.user?.permissions || []).includes("manage_roles") || (session.user?.permissions || []).includes("manage_site")
      },
      storageMode: storage.mode,
      storageProvider: storage.provider,
      persistent: storage.persistent,
      note: storage.note,
      catalog
    }));
    return;
  }

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  if (!canManageCatalog(session.user)) {
    res.statusCode = 403;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "\u041d\u0435\u0434\u043e\u0441\u0442\u0430\u0442\u043d\u044c\u043e \u043f\u0440\u0430\u0432 \u0434\u043b\u044f \u0437\u043c\u0456\u043d\u0438 \u043a\u0430\u0442\u0430\u043b\u043e\u0433\u0443." }));
    return;
  }

  try {
    let raw = "";
    await new Promise((resolve, reject) => {
      req.on("data", (chunk) => {
        raw += chunk;
      });
      req.on("end", resolve);
      req.on("error", reject);
    });

    const body = JSON.parse(raw || "{}");
    if (!body.catalog || !Array.isArray(body.catalog.items) || !Array.isArray(body.catalog.sections)) {
      throw new Error("Invalid catalog payload");
    }

    const saved = await writeCatalog(body.catalog);

    await appendActionLog({
      actor: {
        id: session.user.id,
        username: session.user.username,
        displayName: session.user.displayName,
        role: session.user.role
      },
      action: "catalog_saved",
      target: {
        type: "catalog",
        id: "public-catalog",
        label: "Public market catalog"
      },
      summary: `Catalog saved with ${saved.items.length} items across ${saved.sections.length} sections.`
    });

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, catalog: saved, storage: getStorageMeta() }));
  } catch {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "\u041d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u0437\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u043a\u0430\u0442\u0430\u043b\u043e\u0433." }));
  }
};
