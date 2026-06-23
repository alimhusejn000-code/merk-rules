const { appendActionLog } = require("../../server/shared/action-log-store");
const { buildCookie, createSession, getRequestBody, makePayload } = require("../../server/auth-utils");
const { enrichUser, readAuthConfig, readUsers, writeUsers } = require("../../server/shared/auth-store");
const { requireAuth } = require("../../server/secure-auth");

module.exports = async (req, res) => {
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

  const session = await requireAuth(req, res, { allowPasswordChangeRequired: true });
  if (!session) {
    return;
  }

  try {
    const body = await getRequestBody(req);
    const currentPassword = String(body.currentPassword || "");
    const nextPassword = String(body.nextPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!currentPassword || !nextPassword || !confirmPassword) {
      throw new Error("MISSING_FIELDS");
    }

    if (nextPassword !== confirmPassword) {
      throw new Error("PASSWORD_MISMATCH");
    }

    if (nextPassword.length < 8) {
      throw new Error("PASSWORD_TOO_SHORT");
    }

    const [users, config] = await Promise.all([readUsers(), readAuthConfig()]);
    const currentUser = users.find((user) => user.id === session.user.id);

    if (!currentUser || currentUser.status !== "active") {
      throw new Error("USER_NOT_FOUND");
    }

    if (currentUser.password !== currentPassword) {
      throw new Error("WRONG_CURRENT_PASSWORD");
    }

    if (currentPassword === nextPassword) {
      throw new Error("PASSWORD_SAME");
    }

    currentUser.password = nextPassword;
    currentUser.mustChangePassword = false;
    await writeUsers(users);

    const refreshedUser = enrichUser(currentUser, config);
    const newSession = createSession(makePayload(refreshedUser), process.env.AUTH_SECRET);
    res.setHeader("Set-Cookie", buildCookie(newSession, 60 * 60 * 12));

    await appendActionLog({
      actor: {
        id: refreshedUser.id,
        username: refreshedUser.username,
        displayName: refreshedUser.displayName,
        role: refreshedUser.role
      },
      action: "password_changed_self",
      target: {
        type: "user",
        id: refreshedUser.id,
        label: refreshedUser.username
      },
      summary: "User rotated their own password and cleared the mandatory password-change flag."
    });

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify({
      ok: true,
      user: refreshedUser,
      passwordChangeRequired: false,
      redirectTo: "/zakryta-baza"
    }));
  } catch (error) {
    const messages = {
      MISSING_FIELDS: "\u0417\u0430\u043f\u043e\u0432\u043d\u0438 \u043f\u043e\u0442\u043e\u0447\u043d\u0438\u0439 \u0456 \u043d\u043e\u0432\u0438\u0439 \u043f\u0430\u0440\u043e\u043b\u044c.",
      PASSWORD_MISMATCH: "\u041d\u043e\u0432\u0456 \u043f\u0430\u0440\u043e\u043b\u0456 \u043d\u0435 \u0441\u043f\u0456\u0432\u043f\u0430\u0434\u0430\u044e\u0442\u044c.",
      PASSWORD_TOO_SHORT: "\u041d\u043e\u0432\u0438\u0439 \u043f\u0430\u0440\u043e\u043b\u044c \u043c\u0430\u0454 \u043c\u0456\u0441\u0442\u0438\u0442\u0438 \u0449\u043e\u043d\u0430\u0439\u043c\u0435\u043d\u0448\u0435 8 \u0441\u0438\u043c\u0432\u043e\u043b\u0456\u0432.",
      WRONG_CURRENT_PASSWORD: "\u041f\u043e\u0442\u043e\u0447\u043d\u0438\u0439 \u043f\u0430\u0440\u043e\u043b\u044c \u0432\u043a\u0430\u0437\u0430\u043d\u043e \u043d\u0435\u0432\u0456\u0440\u043d\u043e.",
      PASSWORD_SAME: "\u041d\u043e\u0432\u0438\u0439 \u043f\u0430\u0440\u043e\u043b\u044c \u043c\u0430\u0454 \u0432\u0456\u0434\u0440\u0456\u0437\u043d\u044f\u0442\u0438\u0441\u044f \u0432\u0456\u0434 \u043f\u043e\u0442\u043e\u0447\u043d\u043e\u0433\u043e.",
      USER_NOT_FOUND: "\u041a\u043e\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430 \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e."
    };

    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: messages[error.message] || "\u041d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u043e\u043d\u043e\u0432\u0438\u0442\u0438 \u043f\u0430\u0440\u043e\u043b\u044c." }));
  }
};
