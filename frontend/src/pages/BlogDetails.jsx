
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  CalendarDays,
  MessageCircle,
  RefreshCw,
  Send,
  Trash2,
  UserRound,
} from "lucide-react";
import { api } from "../lib/api";

const BlogDetails = () => {
  const { blogId } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingComment, setDeletingComment] = useState(null);
  const [error, setError] = useState("");

  const fetchBlog = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/api/v1/blog/published/${blogId}`
      );

      setBlog(response.data.blog);
    } catch (err) {
      console.error("Error fetching blog:", err);
      setError(
        err.response?.data?.message || "Unable to load this blog."
      );
    } finally {
      setLoading(false);
    }
  }, [blogId]);

  const fetchComments = useCallback(async () => {
    try {
      setCommentsLoading(true);

      const response = await api.get(
        `/api/v1/comment/blog/${blogId}`
      );

      setComments(response.data.comments || []);
    } catch (err) {
      console.error("Error fetching comments:", err);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  }, [blogId]);

  useEffect(() => {
    fetchBlog();
    fetchComments();
  }, [fetchBlog, fetchComments]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) return;

    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);

      await api.post(`/api/v1/comment/blog/${blogId}`, {
        text: commentText.trim(),
      });

      setCommentText("");
      await fetchComments();
    } catch (err) {
      console.error("Error posting comment:", err);
      alert(
        err.response?.data?.message || "Unable to post your comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingComment(commentId);

      await api.delete(`/api/v1/comment/${commentId}`);

      await fetchComments();
    } catch (err) {
      console.error("Error deleting comment:", err);
      alert(
        err.response?.data?.message || "Unable to delete your comment."
      );
    } finally {
      setDeletingComment(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getUserName = (author) => {
    if (!author) return "Anonymous";

    return (
      `${author.firstName || ""} ${author.lastName || ""}`.trim() ||
      "Anonymous"
    );
  };

  const isCommentOwner = (comment) => {
    const commentUserId =
      comment.userId?._id || comment.userId;

    return (
      user?._id &&
      String(commentUserId) === String(user._id)
    );
  };

  // Open public profile
  const openPublicProfile = (userId) => {
    if (!userId || typeof userId !== "string" && typeof userId !== "object") {
      return;
    }

    const id = String(userId);

    if (!id || id === "[object Object]") return;

    navigate(`/profile/${id}`);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="relative z-0 min-h-screen pt-[150px] md:pt-[110px] bg-[#0f172a] text-white flex items-start justify-center px-4">
        <p className="text-gray-300">Loading blog...</p>
      </div>
    );
  }

  // Error screen
  if (error || !blog) {
    return (
      <div className="relative z-0 min-h-screen pt-[150px] md:pt-[110px] bg-[#0f172a] text-white flex flex-col items-center px-5">
        <p className="text-red-400 mb-5">
          {error || "Blog not found."}
        </p>

        <button
          onClick={() => navigate("/blogs")}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition"
        >
          <ArrowLeft size={18} />
          Back to Blogs
        </button>
      </div>
    );
  }

  const author = blog.author;
  const authorId = author?._id || author;

  return (
    <div className="relative z-0 min-h-screen bg-[#0f172a] text-white px-4 sm:px-6 lg:px-8 pt-[150px] sm:pt-[150px] md:pt-[110px] pb-10">

      <div className="max-w-4xl mx-auto">

        {/* Back to Main Blogs */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate("/blogs")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-gray-200 shadow-md transition hover:border-indigo-400 hover:bg-indigo-600 hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Blogs
          </button>
        </div>

        {/* Blog Article */}
        <article className="bg-[#1e293b] border border-slate-700/60 rounded-2xl overflow-hidden shadow-xl">

          {blog.thumbnail && (
            <img
              src={blog.thumbnail}
              alt={blog.title}
              className="w-full max-h-[480px] object-cover"
            />
          )}

          <div className="p-5 sm:p-8 lg:p-10">

            <span className="inline-block px-3 py-1 rounded-full text-sm bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 mb-5">
              {blog.category}
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold leading-tight mb-4 break-words">
              {blog.title}
            </h1>

            {blog.subtitle && (
              <h2 className="text-lg sm:text-xl text-gray-300 mb-6 break-words">
                {blog.subtitle}
              </h2>
            )}

            {/* Author and Date */}
            <div className="flex flex-wrap items-center gap-5 py-5 border-y border-slate-700/70 mb-8">

              <button
                type="button"
                onClick={() => openPublicProfile(authorId)}
                disabled={!authorId}
                className="flex items-center gap-3 text-left rounded-lg transition hover:bg-slate-700/40 p-2 -ml-2 disabled:cursor-default"
                title="View author's profile"
              >
                {author?.photoUrl ? (
                  <img
                    src={author.photoUrl}
                    alt={getUserName(author)}
                    className="w-11 h-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-indigo-500/20 flex items-center justify-center">
                    <UserRound size={21} className="text-indigo-300" />
                  </div>
                )}

                <div>
                  <p className="text-sm text-gray-400">Written by</p>
                  <p className="font-medium hover:text-indigo-300 transition">
                    {getUserName(author)}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <CalendarDays size={17} />
                {formatDate(blog.createdAt)}
              </div>
            </div>

            {/* Full Blog Content */}
            <div className="text-gray-200 text-base sm:text-lg leading-8 whitespace-pre-wrap break-words">
              {blog.description}
            </div>

          </div>
        </article>

        {/* Comments Section */}
        <section className="mt-10 bg-[#1e293b] border border-slate-700/60 rounded-2xl p-5 sm:p-8">

          <div className="flex items-center justify-between gap-3 mb-7">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <MessageCircle className="text-indigo-400" />
              Comments ({comments.length})
            </h2>

            <button
              onClick={fetchComments}
              disabled={commentsLoading}
              title="Refresh comments"
              className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-slate-700 transition disabled:opacity-50"
            >
              <RefreshCw
                size={19}
                className={commentsLoading ? "animate-spin" : ""}
              />
            </button>
          </div>

          {/* Add Comment */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="mb-8">

              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="w-full bg-[#0f172a] border border-slate-600 rounded-xl p-4 text-white placeholder-gray-500 outline-none focus:border-indigo-500 resize-y"
              />

              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  disabled={submitting || !commentText.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                  {submitting ? "Posting..." : "Post Comment"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-8 p-4 rounded-xl bg-[#0f172a] border border-slate-700 text-gray-300">
              Please{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-indigo-400 hover:text-indigo-300 underline"
              >
                log in
              </button>{" "}
              to write a comment.
            </div>
          )}

          {/* Comments List */}
          {commentsLoading ? (
            <p className="text-gray-400 text-center py-6">
              Loading comments...
            </p>
          ) : comments.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No comments yet. Be the first to comment!
            </p>
          ) : (
            <div className="space-y-5">
              {comments.map((comment) => {
                const commentAuthor = comment.userId;
                const commentAuthorId =
                  commentAuthor?._id || commentAuthor;

                return (
                  <div
                    key={comment._id}
                    className="flex gap-3 border-b border-slate-700/60 pb-5 last:border-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => openPublicProfile(commentAuthorId)}
                      disabled={!commentAuthorId}
                      className="flex-shrink-0 self-start rounded-full transition hover:ring-2 hover:ring-indigo-400 disabled:cursor-default"
                      title="View commenter's profile"
                    >
                      {commentAuthor?.photoUrl ? (
                        <img
                          src={commentAuthor.photoUrl}
                          alt={getUserName(commentAuthor)}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                          <UserRound size={18} className="text-indigo-300" />
                        </div>
                      )}
                    </button>

                    <div className="flex-1 min-w-0">

                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div>
                          <button
                            type="button"
                            onClick={() => openPublicProfile(commentAuthorId)}
                            disabled={!commentAuthorId}
                            className="font-semibold text-left hover:text-indigo-300 transition disabled:cursor-default"
                            title="View commenter's profile"
                          >
                            {getUserName(commentAuthor)}
                          </button>

                          <p className="text-xs text-gray-500">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>

                        {isCommentOwner(comment) && (
                          <button
                            onClick={() =>
                              handleDeleteComment(comment._id)
                            }
                            disabled={deletingComment === comment._id}
                            title="Delete comment"
                            className="text-gray-400 hover:text-red-400 transition disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}
                      </div>

                      <p className="text-gray-300 leading-7 whitespace-pre-wrap break-words">
                        {comment.text}
                      </p>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Back to Blogs - Bottom */}
        <div className="mt-8">
          <button
            type="button"
            onClick={() => navigate("/blogs")}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-gray-200 transition hover:border-indigo-400 hover:bg-indigo-600 hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Blogs
          </button>
        </div>

      </div>
    </div>
  );
};

export default BlogDetails;
