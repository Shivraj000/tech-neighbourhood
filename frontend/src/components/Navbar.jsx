
import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  User2,
  FileText,
  MessageSquare,
  PencilLine,
  LogOut,
  Search,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "sonner";
import { setUser } from "../redux/authSlice";
import { api } from "../lib/api";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [publishedBlogs, setPublishedBlogs] = useState([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Refs
  const desktopProfileRef = useRef(null);
  const mobileProfileRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((store) => store.auth);

  /* ================= FETCH PUBLISHED BLOGS ================= */

  useEffect(() => {
    const fetchPublishedBlogs = async () => {
      try {
        const response = await api.get("/api/v1/blog/published");

        if (response.data.success) {
          setPublishedBlogs(response.data.blogs || []);
        }
      } catch (error) {
        console.error("SEARCH BLOGS ERROR:", error);
      }
    };

    fetchPublishedBlogs();
  }, []);

  /* ================= FILTER SEARCH RESULTS ================= */

  const filteredSearchBlogs = publishedBlogs
    .filter((blog) =>
      blog.title?.toLowerCase().includes(search.trim().toLowerCase())
    )
    .slice(0, 6);

  /* ================= CLOSE DROPDOWNS ================= */

  useEffect(() => {
    const handleOutsideClick = (event) => {
      const clickedInsideDesktopProfile =
        desktopProfileRef.current?.contains(event.target);

      const clickedInsideMobileProfile =
        mobileProfileRef.current?.contains(event.target);

      const clickedInsideDesktopSearch =
        desktopSearchRef.current?.contains(event.target);

      const clickedInsideMobileSearch =
        mobileSearchRef.current?.contains(event.target);

      if (
        !clickedInsideDesktopProfile &&
        !clickedInsideMobileProfile
      ) {
        setIsProfileOpen(false);
      }

      if (
        !clickedInsideDesktopSearch &&
        !clickedInsideMobileSearch
      ) {
        setIsSearchFocused(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsMenuOpen(false);
        setIsSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  /* ================= CLOSE MENUS ================= */

  const closeMenus = () => {
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    setIsSearchFocused(false);
  };

  /* ================= LOGOUT ================= */

  const handleLogout = async () => {
    try {
      await api.get("/api/v1/user/logout");

      dispatch(setUser(null));
      localStorage.removeItem("tb_user");

      toast.success("Logged out successfully");

      closeMenus();
      navigate("/");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Logout failed"
      );
    }
  };

  /* ================= NAVIGATION LINK STYLING ================= */

  const navLinkClass = ({ isActive }) =>
    `relative px-3 py-2 text-sm font-medium transition-colors duration-300 ${
      isActive
        ? "text-indigo-300"
        : "text-gray-300 hover:text-white"
    }`;

  /* ================= SEARCH SUBMIT ================= */

  const handleSearch = (event) => {
    event.preventDefault();

    if (search.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(search.trim())}`);

      setSearch("");
      setIsSearchFocused(false);
      setIsMenuOpen(false);
    }
  };

  /* ================= OPEN SELECTED BLOG ================= */

  const handleSelectBlog = (blogId) => {
    navigate(`/blog/${blogId}`);

    setSearch("");
    setIsSearchFocused(false);
    setIsMenuOpen(false);
  };

  /* ================= SEARCH SUGGESTIONS ================= */

  const renderSearchSuggestions = () => {
    if (!isSearchFocused || !search.trim()) {
      return null;
    }

    return (
      <div className="absolute left-0 top-full z-[100] mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-gray-700 bg-gray-900 shadow-2xl">

        {filteredSearchBlogs.length > 0 ? (
          filteredSearchBlogs.map((blog) => (
            <button
              key={blog._id}
              type="button"
              onClick={() => handleSelectBlog(blog._id)}
              className="flex w-full items-center gap-3 border-b border-gray-800 px-4 py-3 text-left transition last:border-b-0 hover:bg-gray-800"
            >
              {blog.thumbnail ? (
                <img
                  src={blog.thumbnail}
                  alt=""
                  className="h-11 w-11 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                  <FileText size={19} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {blog.title}
                </p>

                <p className="mt-1 truncate text-xs capitalize text-gray-400">
                  {blog.category || "Blog"}
                </p>
              </div>

              <Search
                size={15}
                className="shrink-0 text-gray-500"
              />
            </button>
          ))
        ) : (
          <div className="px-4 py-5 text-center">
            <Search
              size={22}
              className="mx-auto mb-2 text-gray-500"
            />

            <p className="text-sm font-medium text-gray-300">
              No matching blogs found
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Try searching with another title or keyword.
            </p>
          </div>
        )}

      </div>
    );
  };

  /* ================= PROFILE LINKS ================= */

  const profileLinks = [
    {
      to: "/dashboard/profile",
      label: "My Profile",
      icon: User2,
    },
    {
      to: "/dashboard/write-blog",
      label: "Write Post",
      icon: PencilLine,
    },
    {
      to: "/dashboard/your-posts",
      label: "My Posts",
      icon: FileText,
    },
    {
      to: "/dashboard/comments",
      label: "Comments",
      icon: MessageSquare,
    },
  ];

  const renderProfileLinks = () =>
    profileLinks.map(({ to, label, icon: Icon }) => (
      <Link
        key={to}
        to={to}
        onClick={closeMenus}
        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 transition hover:bg-gray-800 hover:text-white"
      >
        <Icon size={17} />
        {label}
      </Link>
    ));

  /* ================= RENDER ================= */

  return (
    <header className="fixed left-0 top-0 z-[60] w-full border-b border-gray-700/80 bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 text-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.25)]">

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

        {/* LOGO */}

        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2"
        >
          <span className="text-xl font-extrabold tracking-tight sm:text-2xl">
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Tech
            </span>

            <span className="text-gray-100">
              {" "}Neighbourhood
            </span>
          </span>
        </Link>

        {/* DESKTOP SEARCH */}

        <form
          ref={desktopSearchRef}
          onSubmit={handleSearch}
          className="relative mx-5 hidden max-w-sm flex-1 items-center rounded-full border border-gray-700 bg-gray-800/80 px-4 py-2 transition focus-within:border-indigo-400/70 md:flex"
        >
          <Search size={17} className="shrink-0 text-gray-400" />

          <input
            type="text"
            value={search}
            onFocus={() => setIsSearchFocused(true)}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search blogs..."
            autoComplete="off"
            className="ml-2 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
          />

          {renderSearchSuggestions()}
        </form>

        {/* DESKTOP NAVIGATION */}

        <nav className="hidden items-center gap-2 md:flex">

          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/blogs" className={navLinkClass}>
            Blogs
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>

          {!user ? (
            <>
              <Link
                to="/login"
                className="ml-2 rounded-lg border border-gray-600 px-4 py-2 text-sm font-semibold text-gray-200 transition hover:border-indigo-400 hover:bg-gray-800"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="rounded-lg bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-400 hover:to-blue-500"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div
              className="relative ml-3"
              ref={desktopProfileRef}
            >
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-400/80 bg-gray-800 text-white shadow-md transition hover:scale-105"
                aria-label="Open profile menu"
                aria-expanded={isProfileOpen}
              >
                {user?.photoUrl ? (
                  <img
                    src={user.photoUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User2 size={20} />
                )}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-14 z-[90] w-60 overflow-hidden rounded-xl border border-gray-700 bg-gray-900/95 py-2 text-gray-100 shadow-2xl backdrop-blur-2xl">

                  <div className="border-b border-gray-700 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-white">
                      {user?.firstName || user?.name || "Welcome"}
                    </p>

                    <p className="truncate text-xs text-gray-400">
                      {user?.email}
                    </p>
                  </div>

                  {renderProfileLinks()}

                  <div className="my-1 border-t border-gray-700" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>

                </div>
              )}
            </div>
          )}
        </nav>

        {/* MOBILE CONTROLS */}

        <div className="flex items-center gap-3 md:hidden">

          {user && (
            <div
              className="relative"
              ref={mobileProfileRef}
            >
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-400 bg-gray-800 text-white"
                aria-label="Open profile menu"
                aria-expanded={isProfileOpen}
              >
                {user?.photoUrl ? (
                  <img
                    src={user.photoUrl}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User2 size={18} />
                )}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-12 z-[90] w-56 overflow-hidden rounded-xl border border-gray-700 bg-gray-900 py-2 text-gray-100 shadow-2xl">

                  <div className="border-b border-gray-700 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-white">
                      {user?.firstName || user?.name || "Welcome"}
                    </p>

                    <p className="truncate text-xs text-gray-400">
                      {user?.email}
                    </p>
                  </div>

                  {renderProfileLinks()}

                  <div className="my-1 border-t border-gray-700" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>

                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-gray-200 transition hover:bg-gray-800"
            aria-label="Toggle navigation"
          >
            {isMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}

      {isMenuOpen && (
        <div className="border-t border-gray-700 bg-gray-950 px-5 pb-5 pt-3 text-gray-100 shadow-xl md:hidden">

          {/* MOBILE SEARCH */}

          <form
            ref={mobileSearchRef}
            onSubmit={handleSearch}
            className="relative mb-4 flex items-center rounded-lg border border-gray-700 bg-gray-800 px-3 py-2"
          >
            <Search size={17} className="shrink-0 text-gray-400" />

            <input
              type="text"
              value={search}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search blogs..."
              autoComplete="off"
              className="ml-2 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
            />

            {renderSearchSuggestions()}
          </form>

          <nav className="flex flex-col gap-1">

            <NavLink
              to="/"
              end
              onClick={closeMenus}
              className={navLinkClass}
            >
              Home
            </NavLink>

            <NavLink
              to="/blogs"
              onClick={closeMenus}
              className={navLinkClass}
            >
              Blogs
            </NavLink>

            <NavLink
              to="/about"
              onClick={closeMenus}
              className={navLinkClass}
            >
              About
            </NavLink>

            {!user && (
              <div className="mt-3 flex gap-3 border-t border-gray-700 pt-4">

                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="flex-1 rounded-lg border border-gray-600 py-2.5 text-center text-sm font-semibold text-gray-200 hover:bg-gray-800"
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  onClick={closeMenus}
                  className="flex-1 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-600 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>

              </div>
            )}

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-3 flex items-center gap-3 border-t border-gray-700 pt-4 text-left text-sm font-medium text-red-400"
              >
                <LogOut size={17} />
                Logout
              </button>
            )}

          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
