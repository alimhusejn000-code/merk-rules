const { COOKIE_NAME, parseCookies, verifySession } = require("../../server/auth-utils");
const { enrichUser, readAuthConfig, readUsers } = require("../../server/shared/auth-store");

module.exports = async (req, res) => {
  const cookies = parseCookies(req);
  const session = verifySession(cookies[COOKIE_NAME], process.env.AUTH_SECRET);

  if (!session) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify({
      authenticated: false,
      passwordChangeRequired: false,
      user: null
    }));
    return;
  }

  const [users, config] = await Promise.all([readUsers(), readAuthConfig()]);
  const currentUser = users.find((user) => user.id === session.user?.id || user.username === session.user?.username);

  if (!currentUser || currentUser.status !== "active") {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify({
      authenticated: false,
      passwordChangeRequired: false,
      user: null
    }));
    return;
  }

  const enrichedUser = enrichUser(currentUser, config);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify({
    authenticated: true,
    passwordChangeRequired: Boolean(currentUser.mustChangePassword),
    user: enrichedUser
  }));
};
