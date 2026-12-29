
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import {
  CalendarDays,
  RefreshCw,
  UserRound,
  BookOpen,
  MessageCircle,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from "lucide-react";

const Blogs = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const searchQuery =
    searchParams.get("search")?.trim().toLowerCase() || "";

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedBlog, setExpandedBlog] = useState(null);
  const [commentsByBlog, setCommentsByBlog] = useState({});
  const [commentText, setCommentText] = useState({});
  const [loadingComments, setLoadingComments] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [commentErrors, setCommentErrors] = useState({});

  const { user } = useSelector((store) => store.auth);

  /* ================= FILTER BLOGS BY TITLE ================= */

  const filteredBlogs = blogs.filter((blog) =>
    blog.title?.toLowerCase().includes(searchQuery)
  );

  /* ================= FETCH BLOGS ================= */

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/v1/blog/published");

      if (response.data.success) {
        setBlogs(response.data.blogs || []);
      }
    } catch (err) {
      console.error("FETCH PUBLISHED BLOGS ERROR:", err);

      setError(
        err.response?.data?.message || "Unable to load blogs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  /* ================= DATE FORMAT ================= */

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  /* ================= AUTHOR NAME ================= */

  const getAuthorName = (author) => {
    if (!author || typeof author !== "object") {
      return "Unknown Author";
    }

    const name = [
      author.firstName,
      author.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    return name || "Unknown Author";
  };

  /* ================= OPEN PUBLIC PROFILE ================= */

  const openPublicProfile = (person) => {
    const personId =
      typeof person === "object" ? person?._id : person;

    if (!personId) return;

    navigate(`/profile/${personId}`);
  };

  /* ================= FETCH COMMENTS ================= */

  const fetchComments = async (blogId) => {
    try {
      setLoadingComments((prev) => ({
        ...prev,
        [blogId]: true,
      }));

      setCommentErrors((prev) => ({
        ...prev,
        [blogId]: "",
      }));

      const response = await api.get(
        `/api/v1/comment/blog/${blogId}`
      );

      if (response.data.success) {
        setCommentsByBlog((prev) => ({
          ...prev,
          [blogId]: response.data.comments || [],
        }));
      }
    } catch (err) {
      console.error("FETCH COMMENTS ERROR:", err);

      setCommentErrors((prev) => ({
        ...prev,
        [blogId]:
          err.response?.data?.message ||
          "Unable to load comments.",
      }));
    } finally {
      setLoadingComments((prev) => ({
        ...prev,
        [blogId]: false,
      }));
    }
  };

  /* ================= TOGGLE COMMENTS ================= */

  const toggleComments = async (blogId) => {
    if (expandedBlog === blogId) {
      setExpandedBlog(null);
      return;
    }

    setExpandedBlog(blogId);
    await fetchComments(blogId);
  };

  /* ================= ADD COMMENT ================= */

  const addComment = async (blogId) => {
    const text = commentText[blogId]?.trim();

    if (!text) return;

    if (!user) {
      setCommentErrors((prev) => ({
        ...prev,
        [blogId]: "Please log in to write a comment.",
      }));
      return;
    }

    try {
      setSubmitting((prev) => ({
        ...prev,
        [blogId]: true,
      }));

      setCommentErrors((prev) => ({
        ...prev,
        [blogId]: "",
      }));

      const response = await api.post(
        `/api/v1/comment/blog/${blogId}`,
        { text }
      );

      if (response.data.success) {
        setCommentText((prev) => ({
          ...prev,
          [blogId]: "",
        }));

        await fetchComments(blogId);

        setBlogs((prev) =>
          prev.map((blog) =>
            blog._id === blogId
              ? {
                  ...blog,
                  comments: [
                    ...(blog.comments || []),
                    response.data.comment._id,
                  ],
                }
              : blog
          )
        );
      }
    } catch (err) {
      console.error("ADD COMMENT ERROR:", err);

      setCommentErrors((prev) => ({
        ...prev,
        [blogId]:
          err.response?.data?.message ||
          "Unable to add comment.",
      }));
    } finally {
      setSubmitting((prev) => ({
        ...prev,
        [blogId]: false,
      }));
    }
  };

  /* ================= DELETE COMMENT ================= */

  const deleteComment = async (blogId, commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      const response = await api.delete(
        `/api/v1/comment/${commentId}`
      );

      if (response.data.success) {
        await fetchComments(blogId);

        setBlogs((prev) =>
          prev.map((blog) =>
            blog._id === blogId
              ? {
                  ...blog,
                  comments: (blog.comments || []).filter(
                    (id) =>
                      String(id?._id || id) !== String(commentId)
                  ),
                }
              : blog
          )
        );
      }
    } catch (err) {
      console.error("DELETE COMMENT ERROR:", err);

      setCommentErrors((prev) => ({
        ...prev,
        [blogId]:
          err.response?.data?.message ||
          "Unable to delete comment.",
      }));
    }
  };

  /* ================= RENDER ================= */

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* HEADER */}

        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Explore Blogs</h1>

            <p style={styles.subtitle}>
              Discover ideas, experiences and stories from our community.
            </p>
          </div>

          <button
            onClick={fetchBlogs}
            disabled={loading}
            style={styles.refreshButton}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* BLOG COUNT */}

        <div style={styles.count}>
          <BookOpen size={19} color="#a78bfa" />

          <span>
            {searchQuery ? "Search Results:" : "Published Blogs:"}{" "}
            <strong>{filteredBlogs.length}</strong>
          </span>
        </div>

        {/* LOADING */}

        {loading ? (
          <div style={styles.centerMessage}>
            Loading published blogs...
          </div>

        ) : error ? (
          <div style={styles.error}>{error}</div>

        ) : filteredBlogs.length === 0 ? (
          <div style={styles.empty}>
            <BookOpen size={45} color="#818cf8" />

            <h2>
              {searchQuery
                ? "No matching blogs found"
                : "No published blogs yet"}
            </h2>

            <p>
              {searchQuery
                ? `No blog titles match "${searchQuery}". Try another keyword.`
                : "Be the first to share something with the community!"}
            </p>
          </div>

        ) : (

          /* BLOG GRID */

          <div style={styles.grid}>
            {filteredBlogs.map((blog) => {
              const comments =
                commentsByBlog[blog._id] || [];

              const commentCount =
                Object.prototype.hasOwnProperty.call(
                  commentsByBlog,
                  blog._id
                )
                  ? comments.length
                  : blog.comments?.length || 0;

              const isExpanded =
                expandedBlog === blog._id;

              return (
                <article key={blog._id} style={styles.card}>

                  {/* THUMBNAIL */}

                  {blog.thumbnail && (
                    <img
                      src={blog.thumbnail}
                      alt={blog.title}
                      style={styles.thumbnail}
                    />
                  )}

                  <div style={styles.cardContent}>

                    <span style={styles.category}>
                      {blog.category}
                    </span>

                    <h2 style={styles.title}>
                      {blog.title}
                    </h2>

                    <p style={styles.description}>
                      {blog.description}
                    </p>

                    {/* READ FULL POST */}

                    <button
                      onClick={() =>
                        navigate(`/blog/${blog._id}`)
                      }
                      style={styles.readMoreButton}
                    >
                      Read Full Post
                      <ArrowRight size={17} />
                    </button>

                    {/* AUTHOR */}

                    <div style={styles.footer}>
                      <button
                        type="button"
                        onClick={() =>
                          openPublicProfile(blog.author)
                        }
                        disabled={!blog.author?._id}
                        style={{
                          ...styles.author,
                          background: "transparent",
                          border: "none",
                          padding: 0,
                          cursor: blog.author?._id
                            ? "pointer"
                            : "default",
                          textAlign: "left",
                          color: "inherit",
                        }}
                        title={
                          blog.author?._id
                            ? "View author's profile"
                            : "Author profile unavailable"
                        }
                      >
                        {blog.author?.photoUrl ? (
                          <img
                            src={blog.author.photoUrl}
                            alt={getAuthorName(blog.author)}
                            style={styles.avatar}
                          />
                        ) : (
                          <div style={styles.avatarPlaceholder}>
                            <UserRound size={17} />
                          </div>
                        )}

                        <div>
                          <p style={styles.authorName}>
                            {getAuthorName(blog.author)}
                          </p>

                          <p style={styles.date}>
                            <CalendarDays size={13} />
                            {formatDate(blog.createdAt)}
                          </p>
                        </div>
                      </button>
                    </div>

                    {/* COMMENT BUTTON */}

                    <button
                      onClick={() => toggleComments(blog._id)}
                      style={styles.commentToggle}
                    >
                      <span style={styles.commentToggleLeft}>
                        <MessageCircle size={18} />
                        Comments ({commentCount})
                      </span>

                      {isExpanded ? (
                        <ChevronUp size={19} />
                      ) : (
                        <ChevronDown size={19} />
                      )}
                    </button>

                    {/* COMMENTS SECTION */}

                    {isExpanded && (
                      <div style={styles.commentsSection}>

                        <h3 style={styles.commentsHeading}>
                          Discussion
                        </h3>

                        {/* ADD COMMENT */}

                        {user ? (
                          <div style={styles.commentForm}>
                            <textarea
                              value={commentText[blog._id] || ""}
                              onChange={(e) =>
                                setCommentText((prev) => ({
                                  ...prev,
                                  [blog._id]: e.target.value,
                                }))
                              }
                              placeholder="Write your comment..."
                              style={styles.commentInput}
                              rows={3}
                              maxLength={2000}
                            />

                            <div style={styles.commentFormFooter}>
                              <span style={styles.characterCount}>
                                {(commentText[blog._id] || "").length}/2000
                              </span>

                              <button
                                onClick={() => addComment(blog._id)}
                                disabled={
                                  submitting[blog._id] ||
                                  !commentText[blog._id]?.trim()
                                }
                                style={{
                                  ...styles.sendButton,
                                  opacity:
                                    submitting[blog._id] ||
                                    !commentText[blog._id]?.trim()
                                      ? 0.5
                                      : 1,
                                }}
                              >
                                <Send size={15} />

                                {submitting[blog._id]
                                  ? "Posting..."
                                  : "Post"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p style={styles.loginMessage}>
                            Please log in to write a comment.
                          </p>
                        )}

                        {/* ERROR MESSAGE */}

                        {commentErrors[blog._id] && (
                          <p style={styles.commentError}>
                            {commentErrors[blog._id]}
                          </p>
                        )}

                        {/* COMMENT LIST */}

                        {loadingComments[blog._id] ? (
                          <p style={styles.commentMessage}>
                            Loading comments...
                          </p>
                        ) : comments.length === 0 ? (
                          <p style={styles.commentMessage}>
                            No comments yet. Start the conversation!
                          </p>
                        ) : (
                          <div style={styles.commentList}>
                            {comments.map((comment) => {
                              const commenter = comment.userId;

                              const isOwnComment =
                                user &&
                                String(
                                  commenter?._id || commenter
                                ) === String(user._id);

                              return (
                                <div
                                  key={comment._id}
                                  style={styles.commentItem}
                                >
                                  <div style={styles.commentTop}>

                                    {/* COMMENTER PROFILE LINK */}

                                    <button
                                      type="button"
                                      onClick={() =>
                                        openPublicProfile(commenter)
                                      }
                                      disabled={
                                        !commenter?._id
                                      }
                                      style={{
                                        ...styles.commentUser,
                                        background: "transparent",
                                        border: "none",
                                        padding: 0,
                                        cursor: commenter?._id
                                          ? "pointer"
                                          : "default",
                                        textAlign: "left",
                                        color: "inherit",
                                      }}
                                      title={
                                        commenter?._id
                                          ? "View commenter's profile"
                                          : "Profile unavailable"
                                      }
                                    >
                                      {commenter?.photoUrl ? (
                                        <img
                                          src={commenter.photoUrl}
                                          alt={getAuthorName(commenter)}
                                          style={styles.commentAvatar}
                                        />
                                      ) : (
                                        <div style={styles.commentAvatarPlaceholder}>
                                          <UserRound size={14} />
                                        </div>
                                      )}

                                      <div>
                                        <p style={styles.commentUserName}>
                                          {getAuthorName(commenter)}
                                        </p>

                                        <p style={styles.commentDate}>
                                          {formatDate(comment.createdAt)}
                                        </p>
                                      </div>
                                    </button>

                                    {/* DELETE COMMENT */}

                                    {isOwnComment && (
                                      <button
                                        onClick={() =>
                                          deleteComment(
                                            blog._id,
                                            comment._id
                                          )
                                        }
                                        style={styles.deleteButton}
                                        title="Delete comment"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    )}
                                  </div>

                                  <p style={styles.commentText}>
                                    {comment.text}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        )}

                      </div>
                    )}

                  </div>
                </article>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

/* ================= STYLES ================= */

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0f172a",
    color: "#fff",
    paddingTop: "125px",
    paddingRight: "25px",
    paddingBottom: "45px",
    paddingLeft: "25px",
    boxSizing: "border-box",
    position: "relative",
    zIndex: 0,
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    width: "100%",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "18px",
    marginBottom: "25px",
  },

  heading: {
    fontSize: "34px",
    fontWeight: "800",
    background: "linear-gradient(90deg,#818cf8,#c084fc)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
  },

  subtitle: {
    color: "#94a3b8",
    marginTop: "10px",
    lineHeight: "1.6",
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 15px",
    background: "#1e293b",
    color: "#fff",
    border: "1px solid #334155",
    borderRadius: "9px",
    cursor: "pointer",
  },

  count: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "14px 18px",
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "12px",
    width: "fit-content",
    color: "#cbd5e1",
    marginBottom: "30px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(min(100%,320px),1fr))",
    gap: "25px",
  },

  card: {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "16px",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },

  thumbnail: {
    width: "100%",
    height: "210px",
    objectFit: "cover",
  },

  cardContent: {
    padding: "22px",
    display: "flex",
    flexDirection: "column",
    flex: 1,
  },

  category: {
    color: "#c4b5fd",
    background: "rgba(139,92,246,0.13)",
    padding: "6px 11px",
    borderRadius: "20px",
    fontSize: "12px",
    width: "fit-content",
    textTransform: "capitalize",
  },

  title: {
    fontSize: "22px",
    fontWeight: "700",
    lineHeight: "1.4",
    margin: "16px 0 10px",
    overflowWrap: "anywhere",
  },

  description: {
    color: "#94a3b8",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    display: "-webkit-box",
    WebkitLineClamp: 6,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    flex: 1,
  },

  readMoreButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    width: "100%",
    padding: "11px 15px",
    marginTop: "15px",
    borderRadius: "9px",
    border: "1px solid rgba(129,140,248,0.4)",
    background: "linear-gradient(90deg,#4338ca,#7e22ce)",
    color: "#fff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.2s ease",
  },

  footer: {
    borderTop: "1px solid #334155",
    paddingTop: "17px",
    marginTop: "20px",
  },

  author: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    objectFit: "cover",
  },

  avatarPlaceholder: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background: "#334155",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#c4b5fd",
  },

  authorName: {
    color: "#e2e8f0",
    fontSize: "14px",
    fontWeight: "600",
    margin: 0,
  },

  date: {
    color: "#94a3b8",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    margin: "5px 0 0",
  },

  commentToggle: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    padding: "13px 14px",
    marginTop: "17px",
    borderRadius: "10px",
    border: "1px solid #475569",
    background: "#172554",
    color: "#c4b5fd",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
  },

  commentToggleLeft: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },

  commentsSection: {
    marginTop: "15px",
    padding: "15px",
    background: "#172033",
    border: "1px solid #334155",
    borderRadius: "12px",
  },

  commentsHeading: {
    fontSize: "17px",
    fontWeight: "700",
    margin: "0 0 15px",
    color: "#e2e8f0",
  },

  commentForm: {
    marginBottom: "18px",
  },

  commentInput: {
    width: "100%",
    boxSizing: "border-box",
    resize: "vertical",
    padding: "12px",
    borderRadius: "9px",
    border: "1px solid #475569",
    background: "#0f172a",
    color: "#fff",
    outline: "none",
    fontSize: "14px",
    lineHeight: "1.6",
    fontFamily: "inherit",
  },

  commentFormFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "9px",
  },

  characterCount: {
    fontSize: "11px",
    color: "#64748b",
  },

  sendButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "9px 14px",
    background: "linear-gradient(90deg,#6366f1,#9333ea)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },

  loginMessage: {
    color: "#fbbf24",
    fontSize: "13px",
    marginBottom: "15px",
  },

  commentError: {
    color: "#f87171",
    fontSize: "13px",
    margin: "10px 0",
  },

  commentMessage: {
    color: "#94a3b8",
    textAlign: "center",
    fontSize: "13px",
    padding: "15px 5px",
  },

  commentList: {
    display: "flex",
    flexDirection: "column",
    gap: "13px",
  },

  commentItem: {
    padding: "12px",
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "10px",
  },

  commentTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },

  commentUser: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
  },

  commentAvatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    objectFit: "cover",
  },

  commentAvatarPlaceholder: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "#334155",
    color: "#c4b5fd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  commentUserName: {
    color: "#e2e8f0",
    fontSize: "12px",
    fontWeight: "600",
    margin: 0,
  },

  commentDate: {
    color: "#64748b",
    fontSize: "10px",
    margin: "3px 0 0",
  },

  commentText: {
    color: "#cbd5e1",
    fontSize: "13px",
    lineHeight: "1.6",
    margin: "11px 0 0",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },

  deleteButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "7px",
    background: "transparent",
    border: "1px solid #475569",
    borderRadius: "7px",
    color: "#f87171",
    cursor: "pointer",
  },

  centerMessage: {
    textAlign: "center",
    padding: "60px 15px",
    color: "#94a3b8",
  },

  error: {
    color: "#f87171",
    textAlign: "center",
    padding: "35px",
  },

  empty: {
    textAlign: "center",
    padding: "65px 20px",
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "15px",
    color: "#cbd5e1",
  },
};

export default Blogs;
