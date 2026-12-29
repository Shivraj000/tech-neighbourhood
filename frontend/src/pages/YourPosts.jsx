
import React, { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import {
  Trash2,
  FileText,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

const YourPosts = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/v1/blog/my");

      if (response.data.success) {
        setBlogs(response.data.blogs || []);
      }
    } catch (err) {
      console.error("FETCH YOUR BLOGS ERROR:", err);

      setError(
        err.response?.data?.message || "Unable to load your blogs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const handleDelete = async (blogId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(blogId);

      const response = await api.delete(`/api/v1/blog/${blogId}`);

      if (response.data.success) {
        setBlogs((previousBlogs) =>
          previousBlogs.filter((blog) => blog._id !== blogId)
        );
      }
    } catch (err) {
      console.error("DELETE BLOG ERROR:", err);

      alert(
        err.response?.data?.message || "Unable to delete this blog."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>My Posts</h1>
            <p style={styles.subtitle}>
              Manage all the blogs you have created.
            </p>
          </div>

          <button
            onClick={fetchBlogs}
            style={styles.refreshButton}
            title="Refresh posts"
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <div style={styles.stats}>
          <FileText size={20} color="#a78bfa" />
          <span>
            Total Posts: <strong>{blogs.length}</strong>
          </span>
        </div>

        {loading ? (
          <div style={styles.centerMessage}>
            Loading your blogs...
          </div>
        ) : error ? (
          <div style={styles.error}>{error}</div>
        ) : blogs.length === 0 ? (
          <div style={styles.empty}>
            <FileText size={42} color="#818cf8" />
            <h2>No blogs yet</h2>
            <p>
              Your published blogs will appear here after you create them.
            </p>
          </div>
        ) : (
          <div style={styles.grid}>
            {blogs.map((blog) => (
              <article key={blog._id} style={styles.card}>
                {blog.thumbnail && (
                  <img
                    src={blog.thumbnail}
                    alt={blog.title}
                    style={styles.thumbnail}
                  />
                )}

                <div style={styles.cardContent}>
                  <div style={styles.cardTop}>
                    <span style={styles.category}>
                      {blog.category}
                    </span>

                    <span
                      style={{
                        ...styles.status,
                        background: blog.isPublished
                          ? "rgba(34,197,94,0.12)"
                          : "rgba(234,179,8,0.12)",
                        color: blog.isPublished
                          ? "#4ade80"
                          : "#facc15",
                      }}
                    >
                      {blog.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>

                  <h2 style={styles.cardTitle}>{blog.title}</h2>

                  <p style={styles.description}>
                    {blog.description}
                  </p>

                  <div style={styles.cardFooter}>
                    <span style={styles.date}>
                      <CalendarDays size={15} />
                      {formatDate(blog.createdAt)}
                    </span>

                    <button
                      onClick={() => handleDelete(blog._id)}
                      disabled={deletingId === blog._id}
                      style={styles.deleteButton}
                    >
                      <Trash2 size={16} />
                      {deletingId === blog._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
  minHeight: "100vh",
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  background: "#0f172a",
  padding: "99px 25px 35px",
  color: "#fff",
},

  container: {
    width: "100%",
    maxWidth: "1150px",
    margin: "0 auto",
    minWidth: 0,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },

  heading: {
    fontSize: "30px",
    fontWeight: "800",
    background: "linear-gradient(90deg,#818cf8,#c084fc)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0,
  },

  subtitle: {
    color: "#94a3b8",
    marginTop: "8px",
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

  stats: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "#1e293b",
    padding: "15px 18px",
    borderRadius: "12px",
    marginBottom: "25px",
    width: "fit-content",
    color: "#cbd5e1",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(min(100%,300px),1fr))",
    gap: "22px",
    width: "100%",
  },

  card: {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "15px",
    overflow: "hidden",
    minWidth: 0,
  },

  thumbnail: {
    width: "100%",
    height: "190px",
    objectFit: "cover",
  },

  cardContent: {
    padding: "20px",
  },

  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    marginBottom: "15px",
  },

  category: {
    color: "#c4b5fd",
    background: "rgba(139,92,246,0.13)",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    textTransform: "capitalize",
  },

  status: {
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
  },

  cardTitle: {
    fontSize: "20px",
    fontWeight: "700",
    margin: "0 0 12px",
    overflowWrap: "anywhere",
  },

  description: {
    color: "#94a3b8",
    lineHeight: "1.6",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    display: "-webkit-box",
    WebkitLineClamp: 4,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    minHeight: "80px",
  },

  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "20px",
    paddingTop: "15px",
    borderTop: "1px solid #334155",
  },

  date: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#94a3b8",
    fontSize: "13px",
  },

  deleteButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    background: "rgba(239,68,68,0.12)",
    border: "1px solid rgba(239,68,68,0.3)",
    color: "#f87171",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
  },

  centerMessage: {
    textAlign: "center",
    padding: "60px 15px",
    color: "#94a3b8",
  },

  error: {
    textAlign: "center",
    color: "#f87171",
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

export default YourPosts;
