const { appendActionLog } = require("../../server/shared/action-log-store");
const { getStorageMeta } = require("../../server/shared/document-store");
const { readAuthConfig, readUsers, sanitizeUser, writeUsers } = require("../../server/shared/auth-store");
const { requireAuth } = require("../../server/secure-auth");

function json(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function canManageUsers(user) {
  const permissions = user?.permissions || [];
  return permissions.includes("manage_roles") || permissions.includes("manage_site");
}

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildRoleCatalog(config) {
  return Object.entries(config?.roles || {}).map(([id, role]) => ({
    id,
    label: role.label,
    permissions: Array.isArray(role.permissions) ? role.permissions : []
  }));
}

function enrichUsers(users, config) {
  const roles = config?.roles || {};
  return users.map((user) => {
    const roleMeta = roles[user.role] || { label: user.role, permissions: [] };
    return {
      ...sanitizeUser(user),
      roleLabel: roleMeta.label,
      permissions: Array.isArray(roleMeta.permissions) ? roleMeta.permissions : []
    };
  });
}

function ensureRoleExists(config, role) {
  if (!config?.roles || !config.roles[role]) {
    throw new Error("ROLE_NOT_FOUND");
  }
}

function ensureUsernameUnique(users, username, currentId) {
  const normalized = String(username || "").trim().toLowerCase();
  const conflict = users.find((user) => user.id !== currentId && user.username.toLowerCase() === normalized);
  if (conflict) {
    throw new Error("USERNAME_IN_USE");
  }
}

function countMercLeaders(users) {
  return users.filter((user) => user.role === "leader_merc" && user.status === "active").length;
}

function ensureMercLeaderRetention(users, currentUser, nextRole, nextStatus) {
  const isMercLeader = currentUser.role === "leader_merc";
  const staysMercLeader = nextRole === "leader_merc" && nextStatus === "active";
  if (isMercLeader && !staysMercLeader && countMercLeaders(users) <= 1) {
    throw new Error("LAST_MERC_LEADER");
  }
}

async function getPayload() {
  const [users, config] = await Promise.all([readUsers(), readAuthConfig()]);
  return {
    users: enrichUsers(users, config),
    roles: buildRoleCatalog(config),
    config: {
      siteTitle: config.siteTitle,
      globalAccessCode: config.globalAccessCode
    },
    storage: getStorageMeta()
  };
}

module.exports = async (req, res) => {
  const session = await requireAuth(req, res);
  if (!session) {
    return;
  }

  if (!canManageUsers(session.user)) {
    json(res, 403, { error: "Forbidden" });
    return;
  }

  if (req.method === "GET") {
    json(res, 200, await getPayload());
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
    const action = body.action;
    const [users, config] = await Promise.all([readUsers(), readAuthConfig()]);

    if (action === "create_user") {
      const username = String(body.username || "").trim();
      const displayName = String(body.displayName || "").trim();
      const password = String(body.password || "");
      const role = String(body.role || "").trim();
      const status = body.status === "disabled" ? "disabled" : "active";
      const mustChangePassword = body.mustChangePassword !== false;

      if (!username || !displayName || !password || !role) {
        throw new Error("INVALID_CREATE");
      }

      ensureRoleExists(config, role);
      ensureUsernameUnique(users, username);

      const id = slugify(body.id || username);
      if (!id) {
        throw new Error("INVALID_ID");
      }
      if (users.some((user) => user.id === id)) {
        throw new Error("ID_IN_USE");
      }

      users.push({
        id,
        username,
        password,
        displayName,
        role,
        status,
        mustChangePassword: Boolean(mustChangePassword)
      });

      await writeUsers(users);
      await appendActionLog({
        actor: {
          id: session.user.id,
          username: session.user.username,
          displayName: session.user.displayName,
          role: session.user.role
        },
        action: "user_created",
        target: {
          type: "user",
          id,
          label: username
        },
        summary: `Created account ${username} with role ${role}.`
      });
      json(res, 200, { ok: true, message: "User created", ...(await getPayload()) });
      return;
    }

    if (action === "update_profile") {
      const id = String(body.id || "").trim();
      const currentUser = users.find((user) => user.id === id);
      if (!currentUser) {
        throw new Error("USER_NOT_FOUND");
      }

      const previous = { ...currentUser };
      const username = String(body.username || "").trim();
      const displayName = String(body.displayName || "").trim();
      const role = String(body.role || "").trim();
      const status = body.status === "disabled" ? "disabled" : "active";
      const mustChangePassword = Boolean(body.mustChangePassword);

      if (!username || !displayName || !role) {
        throw new Error("INVALID_UPDATE");
      }

      ensureRoleExists(config, role);
      ensureUsernameUnique(users, username, id);
      ensureMercLeaderRetention(users, currentUser, role, status);

      if (session.user.id === id && (role !== currentUser.role || status !== currentUser.status)) {
        throw new Error("SELF_PROTECTED");
      }

      currentUser.username = username;
      currentUser.displayName = displayName;
      currentUser.role = role;
      currentUser.status = status;
      currentUser.mustChangePassword = mustChangePassword;

      await writeUsers(users);
      await appendActionLog({
        actor: {
          id: session.user.id,
          username: session.user.username,
          displayName: session.user.displayName,
          role: session.user.role
        },
        action: "user_profile_updated",
        target: {
          type: "user",
          id,
          label: username
        },
        summary: `Updated ${previous.username}: role ${previous.role} -> ${role}, status ${previous.status} -> ${status}.`
      });
      json(res, 200, { ok: true, message: "Profile updated", ...(await getPayload()) });
      return;
    }

    if (action === "set_password") {
      const id = String(body.id || "").trim();
      const currentUser = users.find((user) => user.id === id);
      if (!currentUser) {
        throw new Error("USER_NOT_FOUND");
      }

      const password = String(body.password || "");
      if (!password) {
        throw new Error("INVALID_PASSWORD");
      }

      currentUser.password = password;
      currentUser.mustChangePassword = body.mustChangePassword !== false;

      await writeUsers(users);
      await appendActionLog({
        actor: {
          id: session.user.id,
          username: session.user.username,
          displayName: session.user.displayName,
          role: session.user.role
        },
        action: "user_password_reset",
        target: {
          type: "user",
          id,
          label: currentUser.username
        },
        summary: `Password rotated for ${currentUser.username}. mustChangePassword=${currentUser.mustChangePassword}.`
      });
      json(res, 200, { ok: true, message: "Password updated", ...(await getPayload()) });
      return;
    }

    if (action === "delete_user") {
      const id = String(body.id || "").trim();
      const currentUser = users.find((user) => user.id === id);
      if (!currentUser) {
        throw new Error("USER_NOT_FOUND");
      }

      if (session.user.id === id) {
        throw new Error("SELF_DELETE_FORBIDDEN");
      }

      ensureMercLeaderRetention(users, currentUser, "member", "disabled");

      const nextUsers = users.filter((user) => user.id !== id);
      await writeUsers(nextUsers);
      await appendActionLog({
        actor: {
          id: session.user.id,
          username: session.user.username,
          displayName: session.user.displayName,
          role: session.user.role
        },
        action: "user_deleted",
        target: {
          type: "user",
          id,
          label: currentUser.username
        },
        summary: `Deleted account ${currentUser.username}.`
      });
      json(res, 200, { ok: true, message: "User removed", ...(await getPayload()) });
      return;
    }

    throw new Error("UNKNOWN_ACTION");
  } catch (error) {
    const messages = {
      INVALID_CREATE: "Fill username, display name, password, and role.",
      INVALID_UPDATE: "Fill username, display name, and role.",
      INVALID_PASSWORD: "Enter a new password before saving.",
      INVALID_ID: "Could not generate a valid account ID.",
      USERNAME_IN_USE: "This username is already used by another account.",
      ID_IN_USE: "This account ID already exists.",
      USER_NOT_FOUND: "Account not found.",
      ROLE_NOT_FOUND: "Selected role does not exist in auth config.",
      LAST_MERC_LEADER: "At least one active mercenary leader account must remain.",
      SELF_PROTECTED: "You cannot change your own role or status from this panel.",
      SELF_DELETE_FORBIDDEN: "You cannot delete your own account here.",
      UNKNOWN_ACTION: "Unknown account-management action."
    };

    json(res, 400, { error: messages[error.message] || "Failed to update accounts." });
  }
};
