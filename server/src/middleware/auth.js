const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Sign in to continue." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: "This session is no longer valid." });
    }
    req.user = user;
    return next();
  } catch {
    return res
      .status(401)
      .json({ error: "Your session expired. Please sign in again." });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Sign in to continue." });
    }
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: "Your account role cannot perform this action." });
    }
    return next();
  };
}

module.exports = { signToken, requireAuth, requireRole };
