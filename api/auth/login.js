const { appendActionLog } = require("../../server/shared/action-log-store");
const { buildCookie, createSession, getRequestBody, makePayload, verifyCredentials } = require("../../server/auth-utils");

module.exports = async (req, res) => {
  if (req.method === "GET") {
    res.writeHead(302, { Location: "/login" });
    res.end();
    return;
  }

  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  if (!process.env.AUTH_SECRET) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Missing AUTH_SECRET" }));
    return;
  }

  try {
    const body = await getRequestBody(req);
    const result = await verifyCredentials(body);

    if (!result.ok) {
      res.statusCode = 401;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: result.message }));
      return;
    }

    const session = createSession(makePayload(result.user), process.env.AUTH_SECRET);
    const redirectTo = result.user.mustChangePassword ? "/change-password" : "/zakryta-baza";

    appendActionLog({
      actor: {
        id: result.user.id,
        username: result.user.username,
        displayName: result.user.displayName,
        role: result.user.role
      },
      action: "login_success",
      target: {
        type: "session",
        id: result.user.id,
        label: result.user.username
      },
      summary: result.user.mustChangePassword
        ? "Successful login with mandatory password rotation pending."
        : "Successful login to closed sector."
    }).catch(() => {
      // Login must not fail just because the audit store is read-only on Vercel local mode.
    });

    res.setHeader("Set-Cookie", buildCookie(session, 60 * 60 * 12));
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify({
      ok: true,
      user: result.user,
      passwordChangeRequired: Boolean(result.user.mustChangePassword),
      redirectTo
    }));
  } catch {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "\u041d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u0432\u0438\u043a\u043e\u043d\u0430\u0442\u0438 \u0432\u0445\u0456\u0434." }));
  }
};
