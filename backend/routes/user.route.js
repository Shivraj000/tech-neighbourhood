
import express from "express";

import {
  logout,
  register,
  updateProfile,
  login,
  forgotPassword,
  resetPassword,
  getPublicProfile,
} from "../controllers/user.controller.js";

import { isAuthenticated } from "../middleware/isAuthenticated.js";
import { singleUpload } from "../middleware/multer.js";

const router = express.Router();

/* ================= AUTH ROUTES ================= */

router.route("/register").post(register);
router.route("/login").post(login);

router.get("/logout", logout);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

/* ================= PUBLIC PROFILE ================= */

// Anyone can view a public profile without logging in.
router.get("/profile/:userId", getPublicProfile);

/* ================= PRIVATE PROFILE ================= */

// Only authenticated users can update their own profile.
router
  .route("/profile/update")
  .put(isAuthenticated, singleUpload, updateProfile);

export default router;
