
import React, { useCallback, useEffect, useState } from "react";
import {
  MessageCircle,
  Trash2,
  RefreshCw,
  User,
  CalendarDays,
  MessageSquare,
} from "lucide-react";
import { toast } from "react-toastify";
import { api } from "../lib/api";

const Comments = () => {
  const [myComments, setMyComments] = useState([]);
  const [receivedComments, setReceivedComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [activeTab, setActiveTab] = useState("received");

  // Fetch both types of comments
  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);

      const [myResponse, receivedResponse] = await Promise.all([
        api.get("/api/v1/comment/my"),
        api.get("/api/v1/comment/received"),
      ]);

      setMyComments(myResponse.data.comments || []);
      setReceivedComments(receivedResponse.data.comments || []);
    } catch (error) {
      console.error("Error fetching comments:", error);

      toast.error(
        error.response?.data?.message || "Failed to load comments"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // Delete own comment
  const handleDelete = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(commentId);

      await api.delete(`/api/v1/comment/${commentId}`);

      setMyComments((prev) =>
        prev.filter((comment) => comment._id !== commentId)
      );

      toast.success("Comment deleted successfully");
    } catch (error) {
      console.error("Error deleting comment:", error);

      toast.error(
        error.response?.data?.message || "Failed to delete comment"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getUserName = (user) => {
    if (!user) return "Unknown User";

    return (
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      "Unknown User"
    );
  };

  // Empty state
  const renderEmptyState = (isReceived) => (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
        <MessageCircle size={30} className="text-indigo-400" />
      </div>

      <h3 className="text-lg font-semibold text-white mb-2">
        {isReceived
          ? "No comments received yet"
          : "You haven't commented yet"}
      </h3>

      <p className="text-sm text-gray-400 max-w-sm">
        {isReceived
          ? "When other users comment on your blog posts, their comments will appear here."
          : "Comments you write on other people's blog posts will appear here."}
      </p>
    </div>
  );

  // Comments list
  const renderComments = (comments, isReceived) => {
    if (!comments.length) {
      return renderEmptyState(isReceived);
    }

    return (
      <div className="space-y-4">
        {comments.map((comment) => {
          const commenter = comment.userId;
          const blog = comment.blogId;

          return (
            <div
              key={comment._id}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 hover:bg-white/[0.06] transition-all duration-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {commenter?.photoUrl ? (
                    <img
                      src={commenter.photoUrl}
                      alt={getUserName(commenter)}
                      className="w-11 h-11 rounded-full object-cover border border-white/10"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                      <User size={21} className="text-indigo-300" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="text-white font-semibold truncate">
                      {isReceived ? getUserName(commenter) : "You"}
                    </h3>

                    <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                      <CalendarDays size={13} />
                      <span>{formatDate(comment.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {!isReceived && (
                  <button
                    onClick={() => handleDelete(comment._id)}
                    disabled={deletingId === comment._id}
                    title="Delete comment"
                    className="shrink-0 p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition disabled:opacity-50"
                  >
                    {deletingId === comment._id ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                )}
              </div>

              <div className="mt-4 ml-1">
                <div className="flex items-center gap-2 text-xs text-indigo-300 mb-2">
                  <MessageSquare size={14} />

                  <span>
                    {isReceived
                      ? "Comment on your post"
                      : "Your comment on"}
                  </span>
                </div>

                <p className="text-gray-200 text-sm leading-7 whitespace-pre-wrap break-words">
                  {comment.text}
                </p>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-gray-400 mb-1">
                    Blog post
                  </p>

                  <p className="text-sm text-indigo-300 font-medium">
                    {blog?.title || "Blog no longer available"}
                  </p>

                  {blog?.category && (
                    <span className="inline-block mt-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs">
                      {blog.category}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const displayedComments =
    activeTab === "received" ? receivedComments : myComments;

  return (
    <div className="pt-28 md:pt-16 md:min-h-screen">
      <div className="max-w-6xl mx-auto mt-4 px-4 md:px-6 text-white">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Comments
            </h1>

            <p className="text-gray-400 text-sm mt-2">
              Manage the conversations around your blog posts.
            </p>
          </div>

          <button
            onClick={fetchComments}
            disabled={loading}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.05] hover:bg-white/10 text-gray-200 text-sm transition disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={() => setActiveTab("received")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition ${
              activeTab === "received"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                : "bg-white/[0.05] text-gray-400 border border-white/10 hover:bg-white/10"
            }`}
          >
            <MessageCircle size={17} />
            Comments I Received

            <span className="px-2 py-0.5 rounded-full bg-black/20 text-xs">
              {receivedComments.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("added")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition ${
              activeTab === "added"
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                : "bg-white/[0.05] text-gray-400 border border-white/10 hover:bg-white/10"
            }`}
          >
            <MessageSquare size={17} />
            Comments I Added

            <span className="px-2 py-0.5 rounded-full bg-black/20 text-xs">
              {myComments.length}
            </span>
          </button>
        </div>

        {/* Comments List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw
              size={28}
              className="animate-spin text-indigo-400"
            />
          </div>
        ) : (
          <>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-white">
                {activeTab === "received"
                  ? "Comments I Received"
                  : "Comments I Added"}
              </h2>

              <p className="text-gray-400 text-xs mt-1">
                {displayedComments.length}{" "}
                {displayedComments.length === 1
                  ? "comment"
                  : "comments"}
              </p>
            </div>

            {renderComments(
              displayedComments,
              activeTab === "received"
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Comments;
