const { COOKIE_NAME, parseCookies, verifySession } = require("./auth-utils");
const { enrichUser, readAuthConfig, readUsers } = require("./shared/auth-store");

function json(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function requireAuth(req, res, options = {}) {
  const cookies = parseCookies(req);
  const session = verifySession(cookies[COOKIE_NAME], process.env.AUTH_SECRET);

  if (!session) {
    json(res, 401, { error: "Unauthorized" });
    return null;
  }

  const [users, config] = await Promise.all([readUsers(), readAuthConfig()]);
  const currentUser = users.find((user) => user.id === session.user?.id || user.username === session.user?.username);

  if (!currentUser || currentUser.status !== "active") {
    json(res, 401, { error: "Unauthorized" });
    return null;
  }

  const enrichedUser = enrichUser(currentUser, config);
  if (currentUser.mustChangePassword && !options.allowPasswordChangeRequired) {
    json(res, 428, {
      error: "Password change required",
      code: "PASSWORD_CHANGE_REQUIRED",
      redirectTo: "/change-password",
      user: enrichedUser
    });
    return null;
  }

  return {
    ...session,
    user: enrichedUser
  };
}

async function requirePermission(req, res, permission, options = {}) {
  const session = await requireAuth(req, res, options);
  if (!session) {
    return null;
  }

  const permissions = session.user?.permissions || [];
  if (!permissions.includes(permission)) {
    json(res, 403, { error: "Forbidden" });
    return null;
  }

  return session;
}

module.exports = { requireAuth, requirePermission };
