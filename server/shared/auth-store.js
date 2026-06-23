const { readDocument, writeDocument } = require("./document-store");

const USERS_FALLBACK = [];
const AUTH_CONFIG_FALLBACK = {
  siteTitle: "Alpha Sector",
  globalAccessCode: "SECTOR-2016",
  roles: {}
};

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

async function readUsers() {
  return readDocument("users", USERS_FALLBACK);
}

async function writeUsers(users) {
  return writeDocument("users", users);
}

async function readAuthConfig() {
  return readDocument("auth-config", AUTH_CONFIG_FALLBACK);
}

async function writeAuthConfig(config) {
  return writeDocument("auth-config", config);
}

function getRoleMeta(config, role) {
  const roles = config?.roles || {};
  return roles[role] || { label: role, permissions: [] };
}

function enrichUser(user, config) {
  const roleMeta = getRoleMeta(config, user?.role);
  return {
    ...sanitizeUser(user),
    roleLabel: roleMeta.label,
    permissions: Array.isArray(roleMeta.permissions) ? roleMeta.permissions : []
  };
}

async function resolveUserById(id) {
  const users = await readUsers();
  return users.find((user) => user.id === id) || null;
}

async function resolveUserByUsername(username) {
  const users = await readUsers();
  return users.find((user) => user.username.toLowerCase() === String(username || "").trim().toLowerCase()) || null;
}

module.exports = {
  enrichUser,
  getRoleMeta,
  readAuthConfig,
  readUsers,
  resolveUserById,
  resolveUserByUsername,
  sanitizeUser,
  writeAuthConfig,
  writeUsers
};
