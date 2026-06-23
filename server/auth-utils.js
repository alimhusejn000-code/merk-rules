const crypto = require("crypto");
const { enrichUser, readAuthConfig, readUsers, resolveUserByUsername } = require("./shared/auth-store");

const COOKIE_NAME = "alpha_sector_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

async function getUsers() {
  return readUsers();
}

async function getAuthConfig() {
  return readAuthConfig();
}

async function findUser(username) {
  return resolveUserByUsername(username);
}

async function verifyCredentials({ username, password, accessCode }) {
  const config = await getAuthConfig();
  const user = await findUser(username);

  if (!user || user.status !== "active") {
    return { ok: false, message: "\u041a\u043e\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430 \u043d\u0435 \u0437\u043d\u0430\u0439\u0434\u0435\u043d\u043e \u0430\u0431\u043e \u0434\u043e\u0441\u0442\u0443\u043f \u0432\u0438\u043c\u043a\u043d\u0435\u043d\u043e." };
  }

  if (!password || user.password !== password) {
    return { ok: false, message: "\u041d\u0435\u0432\u0456\u0440\u043d\u0438\u0439 \u043f\u0430\u0440\u043e\u043b\u044c." };
  }

  if (!accessCode || accessCode !== config.globalAccessCode) {
    return { ok: false, message: "\u041d\u0435\u0432\u0456\u0440\u043d\u0438\u0439 \u043a\u043e\u0434 \u0434\u043e\u0441\u0442\u0443\u043f\u0443." };
  }

  return {
    ok: true,
    user: enrichUser(user, config)
  };
}

function encode(input) {
  return Buffer.from(input).toString("base64url");
}

function decode(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(value, secret) {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function createSession(payload, secret) {
  const body = encode(JSON.stringify(payload));
  const signature = sign(body, secret);
  return `${body}.${signature}`;
}

function verifySession(token, secret) {
  if (!token || !secret) {
    return null;
  }

  const [body, signature] = token.split(".");
  if (!body || !signature) {
    return null;
  }

  if (sign(body, secret) !== signature) {
    return null;
  }

  try {
    const payload = JSON.parse(decode(body));
    if (!payload.expiresAt || Date.now() > payload.expiresAt) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const raw = req.headers.cookie || "";
  return raw.split(";").reduce((acc, part) => {
    const [key, ...rest] = part.trim().split("=");
    if (!key) {
      return acc;
    }
    acc[key] = rest.join("=");
    return acc;
  }, {});
}

function buildCookie(value, maxAgeSeconds) {
  return [
    `${COOKIE_NAME}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Secure",
    `Max-Age=${maxAgeSeconds}`
  ].join("; ");
}

function clearCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`;
}

function makePayload(user) {
  return {
    user,
    expiresAt: Date.now() + SESSION_TTL_MS
  };
}

function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        const type = req.headers["content-type"] || "";
        if (type.includes("application/json")) {
          resolve(JSON.parse(raw || "{}"));
          return;
        }

        const params = new URLSearchParams(raw);
        resolve(Object.fromEntries(params.entries()));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

module.exports = {
  COOKIE_NAME,
  SESSION_TTL_MS,
  buildCookie,
  clearCookie,
  createSession,
  getAuthConfig,
  getRequestBody,
  getUsers,
  makePayload,
  parseCookies,
  verifyCredentials,
  verifySession
};
