
import React, { useEffect, useState } from "react";
import { api } from "../lib/api";

const WritePost = () => {
  const [isMobile, setIsMobile] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const checkScreen = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreen();
    window.addEventListener("resize", checkScreen);

    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      !formData.title.trim() ||
      !formData.category ||
      !formData.description.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/v1/blog", {
        title: formData.title.trim(),
        category: formData.category,
        description: formData.description.trim(),
      });

      if (response.data.success) {
        setMessage("Blog published successfully!");

        setFormData({
          title: "",
          category: "",
          description: "",
        });
      }
    } catch (error) {
      console.error("CREATE BLOG ERROR:", error);

      setError(
        error.response?.data?.message ||
          "Something went wrong while saving your blog."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        ...styles.page,
        marginTop: isMobile ? "4.5rem" : "0",
      }}
    >
      <div style={styles.card}>
        <h2 style={styles.heading}>Create Blog</h2>

        <form style={styles.form} onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Blog Title"
            value={formData.title}
            onChange={handleChange}
            style={styles.input}
            required
          />

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            style={{ ...styles.input, ...styles.select }}
            required
          >
            <option value="" disabled>
              Select Category
            </option>
            <option value="tech">Technology</option>
            <option value="programming">Programming</option>
            <option value="ai">AI & ML</option>
            <option value="web">Web Development</option>
            <option value="mobile">Mobile Apps</option>
            <option value="travel">Travel</option>
            <option value="food">Food</option>
            <option value="lifestyle">Lifestyle</option>
            <option value="business">Business</option>
            <option value="startup">Startup</option>
            <option value="education">Education</option>
            <option value="personal">Personal</option>
          </select>

          <textarea
            name="description"
            placeholder="Write your blog..."
            value={formData.description}
            onChange={handleChange}
            style={styles.textarea}
            required
          />

          {message && <p style={styles.successMessage}>{message}</p>}

          {error && <p style={styles.errorMessage}>{error}</p>}

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            disabled={loading}
          >
            {loading ? "Publishing..." : "Publish Blog"}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "2rem 1rem",
    background: "#0f172a",
  },

  card: {
    width: "100%",
    maxWidth: "700px",
    background: "#020617",
    padding: "2rem",
    borderRadius: "16px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
  },

  heading: {
    textAlign: "center",
    marginBottom: "2rem",
    fontSize: "2rem",
    fontWeight: "700",
    background: "linear-gradient(90deg, #6a5cff, #a855f7)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.2rem",
  },

  input: {
    border: "1px solid rgba(255,255,255,0.15)",
    outline: "none",
    backgroundColor: "#111827",
    color: "#ffffff",
    padding: "14px",
    borderRadius: "10px",
    fontSize: "1rem",
  },

  select: {
    appearance: "none",
    cursor: "pointer",
  },

  textarea: {
    border: "1px solid rgba(255,255,255,0.15)",
    outline: "none",
    backgroundColor: "#111827",
    color: "#ffffff",
    padding: "14px",
    borderRadius: "10px",
    fontSize: "1rem",
    resize: "vertical",
    minHeight: "180px",
  },

  button: {
    marginTop: "1rem",
    background: "linear-gradient(90deg, #6366f1, #a855f7)",
    color: "#ffffff",
    border: "none",
    padding: "14px",
    borderRadius: "12px",
    fontSize: "1.05rem",
    fontWeight: "600",
    cursor: "pointer",
  },

  successMessage: {
    color: "#4ade80",
    textAlign: "center",
    fontSize: "0.95rem",
  },

  errorMessage: {
    color: "#f87171",
    textAlign: "center",
    fontSize: "0.95rem",
  },
};

export default WritePost;
