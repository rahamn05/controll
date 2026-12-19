const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Please log in first"
      });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user || !user.active) {
      return res.status(401).json({
        message: "Account is unavailable"
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired login session"
    });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action"
      });
    }

    return next();
  };
}

const adminOnly = authorizeRoles("admin");
const facultyOnly = authorizeRoles("faculty");
const facultyOrAdmin = authorizeRoles("faculty", "admin");

module.exports = {
  protect,
  adminOnly,
  facultyOnly,
  facultyOrAdmin,
  authorizeRoles
};
