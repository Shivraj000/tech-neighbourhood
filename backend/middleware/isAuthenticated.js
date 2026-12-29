
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";


/* ================= REQUIRED AUTHENTICATION ================= */

export const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.SECRET_KEY
    );

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = user;
    req.id = user._id;

    next();

  } catch (error) {
    console.error("Authentication Error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};


/* ================= OPTIONAL AUTHENTICATION ================= */

export const optionalAuthentication = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (token) {
      const decoded = jwt.verify(
        token,
        process.env.SECRET_KEY
      );

      req.user = await User.findById(decoded.userId).select("-password");
    } else {
      req.user = null;
    }

    next();

  } catch (error) {
    req.user = null;
    next();
  }
};
