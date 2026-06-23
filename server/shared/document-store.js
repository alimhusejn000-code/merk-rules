const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "..", "data");
const TABLE_NAME = process.env.SITE_DOCUMENTS_TABLE || "site_documents";
const STORAGE_MODE = (process.env.SITE_STORAGE_MODE || "local").toLowerCase();

const LOCAL_PATHS = {
  catalog: path.join(DATA_DIR, "catalog.json"),
  users: path.join(DATA_DIR, "users.json"),
  "auth-config": path.join(DATA_DIR, "auth-config.json"),
  "site-settings": path.join(DATA_DIR, "site-settings.json"),
  "action-logs": path.join(DATA_DIR, "action-logs.json")
};

function cloneFallback(fallback) {
  return JSON.parse(JSON.stringify(fallback));
}

function ensureLocalDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readLocalDocument(key, fallback) {
  const filePath = LOCAL_PATHS[key];
  if (!filePath) {
    return cloneFallback(fallback);
  }

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return cloneFallback(fallback);
  }
}

function writeLocalDocument(key, payload) {
  const filePath = LOCAL_PATHS[key];
  if (!filePath) {
    throw new Error(`Unknown local document key: ${key}`);
  }

  ensureLocalDirectory();
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

function getSupabaseConfig() {
  return {
    url: process.env.SUPABASE_URL || "",
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || ""
  };
}

function assertSupabaseConfig() {
  const config = getSupabaseConfig();
  if (!config.url || !config.serviceKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  return config;
}

function buildSupabaseHeaders() {
  const { serviceKey } = assertSupabaseConfig();
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json"
  };
}

function buildDocumentUrl(key, extraQuery) {
  const { url } = assertSupabaseConfig();
  const query = extraQuery ? `&${extraQuery}` : "";
  return `${url}/rest/v1/${TABLE_NAME}?key=eq.${encodeURIComponent(key)}&select=key,payload,updated_at${query}`;
}

async function readSupabaseDocument(key, fallback) {
  const response = await fetch(buildDocumentUrl(key, "limit=1"), {
    method: "GET",
    headers: buildSupabaseHeaders()
  });

  if (!response.ok) {
    throw new Error(`Supabase read failed: ${response.status}`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || !rows.length) {
    return cloneFallback(fallback);
  }

  return rows[0].payload ?? cloneFallback(fallback);
}

async function writeSupabaseDocument(key, payload) {
  const { url } = assertSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${TABLE_NAME}?on_conflict=key`, {
    method: "POST",
    headers: {
      ...buildSupabaseHeaders(),
      Prefer: "resolution=merge-duplicates,return=representation"
    },
    body: JSON.stringify([{ key, payload }])
  });

  if (!response.ok) {
    throw new Error(`Supabase write failed: ${response.status}`);
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || !rows.length) {
    return payload;
  }

  return rows[0].payload ?? payload;
}

function getStorageMeta() {
  if (STORAGE_MODE === "supabase") {
    return {
      mode: "supabase",
      provider: "supabase-rest",
      persistent: true,
      note: "Persistent storage is active through Supabase REST documents."
    };
  }

  return {
    mode: "local",
    provider: "local-file",
    persistent: false,
    note: "Local JSON mode is active. On Vercel, file writes may be temporary until external storage is enabled."
  };
}

async function readDocument(key, fallback) {
  if (STORAGE_MODE === "supabase") {
    return readSupabaseDocument(key, fallback);
  }

  return readLocalDocument(key, fallback);
}

async function writeDocument(key, payload) {
  if (STORAGE_MODE === "supabase") {
    return writeSupabaseDocument(key, payload);
  }

  return writeLocalDocument(key, payload);
}

module.exports = {
  getStorageMeta,
  readDocument,
  writeDocument
};
