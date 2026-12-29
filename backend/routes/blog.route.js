
import express from "express";
import {
  isAuthenticated,
  optionalAuthentication,
} from "../middleware/isAuthenticated.js";

import {
  createBlog,
  getPublishedBlog,
  getSingleBlog,
  getOwnBlogs,
  deleteBlog,
  togglePublishBlog,
  likeBlog,
  dislikeBlog,
  getMyTotalBlogLikes,
} from "../controllers/blog.controller.js";

const router = express.Router();

console.log("🔥 BLOG ROUTE FILE LOADED");

// Test route
router.get("/test", (_req, res) => {
  res.json({
    success: true,
    message: "Blog route is working!",
  });
});

// Public routes
router.get("/published", getPublishedBlog);

// Public blog viewing with optional authentication
router.get(
  "/published/:blogId",
  optionalAuthentication,
  getSingleBlog
);

// Protected routes
router.get("/my", isAuthenticated, getOwnBlogs);
router.get("/my/likes", isAuthenticated, getMyTotalBlogLikes);

router.post("/", isAuthenticated, createBlog);

router.patch("/:blogId/publish", isAuthenticated, togglePublishBlog);

router.post("/:id/like", isAuthenticated, likeBlog);
router.post("/:id/dislike", isAuthenticated, dislikeBlog);

router.delete("/:id", isAuthenticated, deleteBlog);

export default router;
