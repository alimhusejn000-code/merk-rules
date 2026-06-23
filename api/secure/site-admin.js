const { appendActionLog } = require("../../server/shared/action-log-store");
const { readAuthConfig, writeAuthConfig } = require("../../server/shared/auth-store");
const { getStorageMeta } = require("../../server/shared/document-store");
const { readSiteSettings, writeSiteSettings } = require("../../server/shared/site-store");
const { requirePermission } = require("../../server/secure-auth");

function json(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function buildPayload() {
  const [settings, authConfig] = await Promise.all([readSiteSettings(), readAuthConfig()]);
  return {
    settings,
    auth: {
      siteTitle: authConfig.siteTitle || settings.siteTitle,
      globalAccessCode: authConfig.globalAccessCode
    },
    storage: getStorageMeta()
  };
}

module.exports = async (req, res) => {
  const session = await requirePermission(req, res, "manage_site");
  if (!session) {
    return;
  }

  if (req.method === "GET") {
    json(res, 200, await buildPayload());
    return;
  }

  if (req.method !== "POST") {
    json(res, 405, { error: "Method not allowed" });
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
    const settings = body.settings;
    const globalAccessCode = String(body.globalAccessCode || "").trim();

    if (!settings || typeof settings !== "object") {
      throw new Error("INVALID_SETTINGS");
    }

    if (!globalAccessCode) {
      throw new Error("INVALID_ACCESS_CODE");
    }

    const authConfig = await readAuthConfig();
    authConfig.siteTitle = settings.siteTitle || authConfig.siteTitle;
    authConfig.globalAccessCode = globalAccessCode;

    await Promise.all([
      writeSiteSettings(settings),
      writeAuthConfig(authConfig)
    ]);

    await appendActionLog({
      actor: {
        id: session.user.id,
        username: session.user.username,
        displayName: session.user.displayName,
        role: session.user.role
      },
      action: "site_settings_updated",
      target: {
        type: "site",
        id: "site-settings",
        label: settings.siteTitle || "site-settings"
      },
      summary: "Leader updated site shell texts and rotated the global access code."
    });

    json(res, 200, { ok: true, ...(await buildPayload()) });
  } catch (error) {
    const messages = {
      INVALID_SETTINGS: "Settings payload is invalid.",
      INVALID_ACCESS_CODE: "Global access code cannot be empty."
    };
    json(res, 400, { error: messages[error.message] || "Failed to update site settings." });
  }
};
