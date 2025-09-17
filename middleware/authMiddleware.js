
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      console.log("🔑 Token received:", token);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ Decoded token:", decoded);

      req.user = await User.findById(decoded.id).select("-password");
      console.log("👤 User found:", req.user ? req.user._id : "No user");

      if (!req.user) {
        console.log("❌ User not found in DB");
        return res.status(401).json({ message: "User not found" });
      }

      if (!req.user.isActive) {
        console.log("⚠️ Account is deactivated:", req.user._id);
        return res.status(401).json({ message: "Account is deactivated" });
      }

      next();
    } catch (error) {
      console.log("❌ Token verification failed:", error.message);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    console.log("❌ No token provided");
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

// Admin middleware
const admin = (req, res, next) => {
  console.log("🔐 Checking admin access for user:", req.user ? req.user._id : "No user");
  if (req.user && req.user.role === "admin") {
    console.log("✅ User is admin");
    next();
  } else {
    console.log("❌ User not authorized as admin");
    res.status(403).json({ message: "Not authorized as admin" });
  }
};

// Seller middleware
const seller = (req, res, next) => {
  console.log("🔐 Checking seller/admin access for user:", req.user ? req.user._id : "No user");
  if (req.user && (req.user.role === "seller" || req.user.role === "admin")) {
    console.log("✅ User is seller or admin");
    next();
  } else {
    console.log("❌ User not authorized as seller");
    res.status(403).json({ message: "Not authorized as seller" });
  }
};

// Optional auth - doesn't require token but sets user if present
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      console.log("🔑 Optional auth token received:", token);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ Optional auth decoded token:", decoded);

      req.user = await User.findById(decoded.id).select("-password");
      console.log("👤 Optional auth user:", req.user ? req.user._id : "No user");
    } catch (error) {
      console.log("⚠️ Optional auth failed, invalid token:", error.message);
      req.user = null;
    }
  } else {
    console.log("ℹ️ No token provided in optionalAuth");
  }

  next();
};

module.exports = { protect, admin, seller, optionalAuth };
