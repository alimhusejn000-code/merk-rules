const { clearCookie } = require("../../server/auth-utils");

module.exports = (req, res) => {
  res.setHeader("Set-Cookie", clearCookie());
  res.writeHead(302, { Location: "/login" });
  res.end();
};
