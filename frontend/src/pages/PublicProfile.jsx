
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  UserRound,
  BriefcaseBusiness,
  BookOpen,
  CalendarDays,
  ArrowLeft,
  Github,
  Linkedin,
  Instagram,
  Facebook,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { api } from "../lib/api";

const PublicProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/api/v1/user/profile/${userId}`
      );

      if (response.data.success) {
        setProfile(response.data.user);
        setBlogs(response.data.blogs || []);
      } else {
        setError("Unable to load profile.");
      }
    } catch (err) {
      console.error("FETCH PUBLIC PROFILE ERROR:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load this profile."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const getFullName = (user) => {
    if (!user) return "Unknown User";

    return (
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      "Unknown User"
    );
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getSafeUrl = (url) => {
    if (!url || typeof url !== "string") return null;

    try {
      const parsedUrl = new URL(
        url.startsWith("http://") || url.startsWith("https://")
          ? url
          : `https://${url}`
      );

      if (
        parsedUrl.protocol !== "https:" &&
        parsedUrl.protocol !== "http:"
      ) {
        return null;
      }

      return parsedUrl.href;
    } catch {
      return null;
    }
  };

  const socialLinks = profile
    ? [
        {
          name: "GitHub",
          value: profile.github,
          icon: <Github size={19} />,
        },
        {
          name: "LinkedIn",
          value: profile.linkedin,
          icon: <Linkedin size={19} />,
        },
        {
          name: "Instagram",
          value: profile.instagram,
          icon: <Instagram size={19} />,
        },
        {
          name: "Facebook",
          value: profile.facebook,
          icon: <Facebook size={19} />,
        },
      ].filter((item) => getSafeUrl(item.value))
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-white pt-[150px] flex justify-center">
        <p className="text-gray-300">Loading profile...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-white pt-[150px] px-5 flex flex-col items-center">
        <p className="text-red-400 mb-5">
          {error || "Profile not found."}
        </p>

        <button
          onClick={() => navigate("/blogs")}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700"
        >
          <ArrowLeft size={18} />
          Back to Blogs
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white pt-[145px] sm:pt-[150px] md:pt-[110px] pb-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2.5 mb-7 rounded-lg border border-slate-600 bg-slate-800 hover:bg-indigo-600 transition"
        >
          <ArrowLeft size={18} />
          Go Back
        </button>

        {/* PROFILE */}

        <section className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 sm:p-9 shadow-xl">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">

            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={getFullName(profile)}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-indigo-500/40"
              />
            ) : (
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-indigo-500/20 flex items-center justify-center border-4 border-indigo-500/30">
                <UserRound size={48} className="text-indigo-300" />
              </div>
            )}

            <div className="text-center sm:text-left flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold break-words">
                {getFullName(profile)}
              </h1>

              {profile.occupation && (
                <p className="flex items-center justify-center sm:justify-start gap-2 mt-3 text-indigo-300">
                  <BriefcaseBusiness size={17} />
                  {profile.occupation}
                </p>
              )}

              <div className="flex items-center justify-center sm:justify-start gap-2 mt-4 text-gray-400 text-sm">
                <BookOpen size={17} />
                {blogs.length} Published{" "}
                {blogs.length === 1 ? "Blog" : "Blogs"}
              </div>
            </div>
          </div>

          {/* BIO */}

          <div className="mt-8 pt-6 border-t border-slate-700">
            <h2 className="text-lg font-semibold mb-3">
              About
            </h2>

            <p className="text-gray-300 leading-7 whitespace-pre-wrap break-words">
              {profile.bio || "This user hasn't added a bio yet."}
            </p>
          </div>

          {/* SOCIAL LINKS */}

          {socialLinks.length > 0 && (
            <div className="mt-7 pt-6 border-t border-slate-700">
              <h2 className="text-lg font-semibold mb-4">
                Connect with {profile.firstName}
              </h2>

              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={getSafeUrl(social.value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600 text-gray-200 hover:bg-indigo-600 hover:border-indigo-500 transition"
                  >
                    {social.icon}
                    <span>{social.name}</span>
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* PUBLISHED BLOGS */}

        <section className="mt-10">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold">
                Published Blogs
              </h2>

              <p className="text-gray-400 mt-1 text-sm">
                Explore posts written by {profile.firstName}.
              </p>
            </div>

            <button
              onClick={fetchProfile}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 hover:bg-indigo-600 transition disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {blogs.length === 0 ? (
            <div className="text-center py-14 bg-[#1e293b] border border-slate-700 rounded-2xl">
              <BookOpen
                size={42}
                className="mx-auto text-indigo-400 mb-4"
              />

              <h3 className="text-lg font-semibold">
                No published blogs yet
              </h3>

              <p className="text-gray-400 mt-2">
                This author hasn't published any blogs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {blogs.map((blog) => (
                <article
                  key={blog._id}
                  className="bg-[#1e293b] border border-slate-700 rounded-xl overflow-hidden hover:border-indigo-500/70 transition"
                >
                  {blog.thumbnail && (
                    <img
                      src={blog.thumbnail}
                      alt={blog.title}
                      className="w-full h-48 object-cover"
                    />
                  )}

                  <div className="p-5">
                    <span className="inline-block px-3 py-1 rounded-full text-xs bg-indigo-500/15 text-indigo-300">
                      {blog.category}
                    </span>

                    <h3 className="text-xl font-bold mt-4 mb-2 break-words">
                      {blog.title}
                    </h3>

                    {blog.subtitle && (
                      <p className="text-gray-300 text-sm mb-2 break-words">
                        {blog.subtitle}
                      </p>
                    )}

                    <p className="text-gray-400 text-sm leading-6 line-clamp-3 break-words">
                      {blog.description}
                    </p>

                    <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-700">
                      <span className="flex items-center gap-2 text-gray-400 text-xs">
                        <CalendarDays size={14} />
                        {formatDate(blog.createdAt)}
                      </span>

                      <button
                        onClick={() => navigate(`/blog/${blog._id}`)}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-sm font-medium transition"
                      >
                        Read Blog
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default PublicProfile;
