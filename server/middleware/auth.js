import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header) {
      return res.status(401).json({
        message: "Access denied. No token provided."
      });
    }

    const token = header.startsWith("Bearer ")
      ? header.split(" ")[1]
      : header;

    if (!token) {
      return res.status(401).json({
        message: "Invalid token format."
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();

  } catch (err) {
    console.error("JWT Error:", err.message);

    return res.status(403).json({
      message: "Invalid or expired token."
    });
  }
};