
import mongoose from "mongoose";
import { Blog } from "../models/blog.model.js";
import cloudinary from "../utils/cloudinary.js";
import getDataUri from "../utils/dataUri.js";

/* ================= CREATE BLOG ================= */

export const createBlog = async (req, res) => {
  try {
    const { title, category, description } = req.body;

    if (!title?.trim() || !category || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title, category and description are required",
      });
    }

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const blog = await Blog.create({
      title: title.trim(),
      category,
      description: description.trim(),
      author: req.user._id,
      isPublished: true,
    });

    await blog.populate("author", "firstName lastName photoUrl");

    return res.status(201).json({
      success: true,
      message: "Blog saved and published successfully",
      blog,
    });
  } catch (error) {
    console.error("CREATE BLOG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create blog",
    });
  }
};

/* ================= UPDATE BLOG ================= */

export const updateBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { title, subtitle, description, category } = req.body;

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot update someone else's blog",
      });
    }

    let thumbnail;

    if (req.file) {
      const fileUri = getDataUri(req.file);
      const uploadRes = await cloudinary.uploader.upload(fileUri);
      thumbnail = uploadRes.secure_url;
    }

    blog.title = title?.trim() || blog.title;
    blog.subtitle = subtitle ?? blog.subtitle;
    blog.description = description ?? blog.description;
    blog.category = category ?? blog.category;

    if (thumbnail) {
      blog.thumbnail = thumbnail;
    }

    await blog.save();
    await blog.populate("author", "firstName lastName photoUrl");

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog,
    });
  } catch (error) {
    console.error("UPDATE BLOG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Error updating blog",
    });
  }
};

/* ================= GET ALL BLOGS ================= */

export const getAllBlogs = async (_req, res) => {
  try {
    const blogs = await Blog.find()
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName photoUrl")
      .populate({
        path: "comments",
        populate: {
          path: "userId",
          select: "firstName lastName photoUrl",
        },
      });

    return res.status(200).json({
      success: true,
      blogs,
    });
  } catch (error) {
    console.error("GET ALL BLOGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching blogs",
    });
  }
};

/* ================= GET PUBLISHED BLOGS ================= */

export const getPublishedBlog = async (_req, res) => {
  try {
    const blogs = await Blog.find({
      isPublished: true,
    })
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName photoUrl");

    return res.status(200).json({
      success: true,
      blogs,
    });
  } catch (error) {
    console.error("GET PUBLISHED BLOGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get published blogs",
    });
  }
};

/* ================= GET SINGLE PUBLISHED BLOG ================= */

/* ================= GET SINGLE PUBLISHED BLOG ================= */

export const getSingleBlog = async (req, res) => {
  try {
    const { blogId } = req.params;

    if (!mongoose.isValidObjectId(blogId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    let blog;

    // Do not count the author's own visits
    if (
      req.user &&
      req.user._id.toString()
    ) {
      const existingBlog = await Blog.findOne({
        _id: blogId,
        isPublished: true,
      }).select("author");

      if (!existingBlog) {
        return res.status(404).json({
          success: false,
          message: "Published blog not found",
        });
      }

      if (existingBlog.author.toString() === req.user._id.toString()) {
        blog = await Blog.findById(blogId);
      } else {
        blog = await Blog.findOneAndUpdate(
          {
            _id: blogId,
            isPublished: true,
          },
          {
            $inc: { views: 1 },
          },
          {
            new: true,
          }
        );
      }
    } else {
      // Count visits from logged-out visitors
      blog = await Blog.findOneAndUpdate(
        {
          _id: blogId,
          isPublished: true,
        },
        {
          $inc: { views: 1 },
        },
        {
          new: true,
        }
      );
    }

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found",
      });
    }

    await blog.populate("author", "firstName lastName photoUrl");

    return res.status(200).json({
      success: true,
      blog,
    });
  } catch (error) {
    console.error("GET SINGLE BLOG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch blog",
    });
  }
};

/* ================= TOGGLE PUBLISH ================= */

export const togglePublishBlog = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot change someone else's blog",
      });
    }

    blog.isPublished = !blog.isPublished;

    await blog.save();

    return res.status(200).json({
      success: true,
      message: blog.isPublished ? "Blog published" : "Blog unpublished",
      blog,
    });
  } catch (error) {
    console.error("TOGGLE PUBLISH ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update publish status",
    });
  }
};

/* ================= GET OWN BLOGS ================= */

export const getOwnBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      author: req.user._id,
    })
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName photoUrl");

    return res.status(200).json({
      success: true,
      blogs,
    });
  } catch (error) {
    console.error("GET OWN BLOGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Error fetching your blogs",
    });
  }
};

/* ================= DELETE BLOG ================= */

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete someone else's blog",
      });
    }

    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.error("DELETE BLOG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Error deleting blog",
    });
  }
};

/* ================= LIKE BLOG ================= */

export const likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    await blog.updateOne({
      $addToSet: {
        likes: req.user._id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Blog liked",
    });
  } catch (error) {
    console.error("LIKE BLOG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Like failed",
    });
  }
};

/* ================= DISLIKE BLOG ================= */

export const dislikeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    await blog.updateOne({
      $pull: {
        likes: req.user._id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Blog disliked",
    });
  } catch (error) {
    console.error("DISLIKE BLOG ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Dislike failed",
    });
  }
};

/* ================= TOTAL LIKES ================= */

export const getMyTotalBlogLikes = async (req, res) => {
  try {
    const blogs = await Blog.find({
      author: req.user._id,
    }).select("likes");

    const totalLikes = blogs.reduce(
      (total, blog) => total + blog.likes.length,
      0
    );

    return res.status(200).json({
      success: true,
      totalBlogs: blogs.length,
      totalLikes,
    });
  } catch (error) {
    console.error("TOTAL BLOG LIKES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch total likes",
    });
  }
};
