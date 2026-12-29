
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart3, Eye, MessageSquare } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { api } from "../lib/api";
import { setBlog } from "../redux/blogSlice";

const TotalProperty = () => {
  const dispatch = useDispatch();

  const { blog } = useSelector((store) => store.blog || {});

  const blogArr = useMemo(
    () => (Array.isArray(blog) ? blog : []),
    [blog]
  );

  const [totalComments, setTotalComments] = useState(0);
  const [loading, setLoading] = useState(true);

  const totalViews = useMemo(() => {
    return blogArr.reduce(
      (total, item) => total + (Number(item.views) || 0),
      0
    );
  }, [blogArr]);

  const fetchStatistics = useCallback(async () => {
    try {
      const [blogsResponse, commentsResponse] = await Promise.all([
        api.get("/api/v1/blog/my"),
        api.get("/api/v1/comment/received"),
      ]);

      if (
        blogsResponse.data?.success &&
        Array.isArray(blogsResponse.data.blogs)
      ) {
        dispatch(setBlog(blogsResponse.data.blogs));
      }

      if (
        commentsResponse.data?.success &&
        Array.isArray(commentsResponse.data.comments)
      ) {
        setTotalComments(commentsResponse.data.comments.length);
      }
    } catch (error) {
      console.error("PROFILE STATISTICS ERROR:", error);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchStatistics();

    // Refresh statistics every 15 seconds
    const interval = setInterval(fetchStatistics, 15000);

    // Refresh when the user returns to the profile tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchStatistics();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      clearInterval(interval);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchStatistics]);

  const stats = [
    {
      title: "Total Views",
      value: totalViews.toLocaleString("en-IN"),
      icon: Eye,
    },
    {
      title: "Total Blogs",
      value: blogArr.length.toLocaleString("en-IN"),
      icon: BarChart3,
    },
    {
      title: "Comments Received",
      value: totalComments.toLocaleString("en-IN"),
      icon: MessageSquare,
    },
  ];

  if (loading) {
    return (
      <div className="md:p-10 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-7">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="card w-full bg-base-100/70 backdrop-blur border border-base-200 shadow-xl"
            >
              <div className="card-body animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-24 bg-base-300 rounded" />
                  <div className="h-5 w-5 bg-base-300 rounded" />
                </div>

                <div className="mt-2 h-8 w-20 bg-base-300 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="md:p-10 p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-7">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="card w-full bg-base-100/70 backdrop-blur border border-base-200 shadow-xl hover:shadow-2xl transition-shadow"
          >
            <div className="card-body p-5">
              <div className="flex items-center justify-between">
                <h3 className="card-title text-sm font-medium">
                  {stat.title}
                </h3>

                <stat.icon className="h-5 w-5 text-base-content/60" />
              </div>

              <div className="mt-2 text-3xl font-extrabold">
                {stat.value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TotalProperty;
