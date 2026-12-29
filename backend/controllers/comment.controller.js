
import { Blog } from "../models/blog.model.js";
import { Comment } from "../models/comment.model.js";

/* ================= ADD COMMENT ================= */

export const addComment = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    const blog = await Blog.findOne({
      _id: blogId,
      isPublished: true,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found",
      });
    }

    const comment = await Comment.create({
      text: text.trim(),
      userId: req.user._id,
      blogId: blog._id,
    });

    // Store comment reference inside the blog
    blog.comments.push(comment._id);
    await blog.save();

    await comment.populate(
      "userId",
      "firstName lastName photoUrl"
    );

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });

  } catch (error) {
    console.error("ADD COMMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment",
    });
  }
};


/* ================= GET BLOG COMMENTS ================= */

export const getBlogComments = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await Blog.findOne({
      _id: blogId,
      isPublished: true,
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found",
      });
    }

    const comments = await Comment.find({
      blogId,
    })
      .sort({ createdAt: -1 })
      .populate("userId", "firstName lastName photoUrl");

    return res.status(200).json({
      success: true,
      comments,
    });

  } catch (error) {
    console.error("GET BLOG COMMENTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments",
    });
  }
};


/* ================= DELETE COMMENT ================= */

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    // Only the comment's author can delete it
    if (
      comment.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments",
      });
    }

    await Blog.findByIdAndUpdate(comment.blogId, {
      $pull: {
        comments: comment._id,
      },
    });

    await comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });

  } catch (error) {
    console.error("DELETE COMMENT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
};


/* ================= COMMENTS I DO ================= */

export const getMyComments = async (req, res) => {
  try {
    const comments = await Comment.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1 })
      .populate("userId", "firstName lastName photoUrl")
      .populate("blogId", "title category");

    return res.status(200).json({
      success: true,
      comments,
    });

  } catch (error) {
    console.error("GET MY COMMENTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your comments",
    });
  }
};


/* ================= COMMENTS I GET ================= */

export const getCommentsOnMyBlogs = async (req, res) => {
  try {
    const myBlogs = await Blog.find({
      author: req.user._id,
    }).select("_id");

    const blogIds = myBlogs.map((blog) => blog._id);

    const comments = await Comment.find({
      blogId: { $in: blogIds },
      userId: { $ne: req.user._id },
    })
      .sort({ createdAt: -1 })
      .populate("userId", "firstName lastName photoUrl")
      .populate("blogId", "title category");

    return res.status(200).json({
      success: true,
      comments,
    });

  } catch (error) {
    console.error("GET COMMENTS ON MY BLOGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments on your blogs",
    });
  }
};
