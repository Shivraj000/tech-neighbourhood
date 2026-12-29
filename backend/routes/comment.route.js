
import express from "express";
import { isAuthenticated } from "../middleware/isAuthenticated.js";

import {
  addComment,
  getBlogComments,
  deleteComment,
  getMyComments,
  getCommentsOnMyBlogs,
} from "../controllers/comment.controller.js";

const router = express.Router();

// Public route
router.get("/blog/:blogId", getBlogComments);

// Protected routes
router.post("/blog/:blogId", isAuthenticated, addComment);

router.delete("/:commentId", isAuthenticated, deleteComment);

router.get("/my", isAuthenticated, getMyComments);

router.get("/received", isAuthenticated, getCommentsOnMyBlogs);

export default router;
