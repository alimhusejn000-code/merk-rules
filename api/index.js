const handlers = {
  "auth/login": require("./auth/login"),
  "auth/logout": require("./auth/logout"),
  "auth/session": require("./auth/session"),
  "auth/change-password": require("./auth/change-password"),
  "public/catalog": require("./public/catalog"),
  "public/site-config": require("./public/site-config"),
  "public/vacancy": require("./public/vacancy"),
  "secure/action-logs": require("./secure/action-logs"),
  "secure/catalog-admin": require("./secure/catalog-admin"),
  "secure/site-admin": require("./secure/site-admin"),
  "secure/users-admin": require("./secure/users-admin"),
  "secure/content": require("./secure/content"),
  "secure/online": require("../server/handlers/online"),
  "secure/materials": require("../server/handlers/materials"),
  "secure/discord": require("../server/handlers/discord")
};

function resolveRoute(req) {
  const requestUrl = new URL(req.url, "http://localhost");
  const routedPath = requestUrl.searchParams.get("path");

  if (routedPath) {
    requestUrl.searchParams.delete("path");
    req.url = `${requestUrl.pathname}${requestUrl.search}`;
    return routedPath.replace(/^\/+|\/+$/g, "");
  }

  return requestUrl.pathname.replace(/^\/?api\/?/, "").replace(/^\/+|\/+$/g, "");
}

module.exports = async (req, res) => {
  const route = resolveRoute(req);
  const handler = handlers[route];

  if (!handler) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "API route not found", route }));
    return;
  }

  return handler(req, res);
};
