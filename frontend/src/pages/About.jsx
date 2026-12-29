
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  PenTool,
  ShieldCheck,
  Rocket,
  Sparkles,
  Mail,
} from "lucide-react";

import devavatar from "../assets/devavatar.jpeg";

const LOGO_URL =
  "https://img.daisyui.com/images/stock/photo-1507358522600-9f71e620c44e.webp";

const CONTACT_EMAIL = "shiv4working@gmail.com";

export default function About() {
  const spotlightRef = useRef(null);
  const auroraRef = useRef(null);

  // Mouse spotlight
  useEffect(() => {
    const el = spotlightRef.current;
    if (!el) return;

    const move = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;

      el.style.background = `radial-gradient(520px circle at ${x}% ${y}%, rgba(255,255,255,0.08), transparent 75%)`;
    };

    window.addEventListener("mousemove", move);

    return () => window.removeEventListener("mousemove", move);
  }, []);

  // Parallax aurora
  useEffect(() => {
    const el = auroraRef.current;
    if (!el) return;

    let raf = 0;

    const onScroll = () => {
      if (raf) return;

      raf = requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        el.style.transform = `translate3d(0, ${y * -0.04}px, 0) scale(1.06)`;
        raf = 0;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll-trigger reveals
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll(".reveal").forEach((el) => {
        el.classList.add("show");
      });
      return;
    }

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((el) => {
        el.classList.add("show");
      });
      return;
    }

    const opts = {
      root: null,
      rootMargin: "0px 0px -10% 0px",
      threshold: 0.05,
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          io.unobserve(entry.target);
        }
      });
    }, opts);

    document.querySelectorAll(".reveal").forEach((el) => {
      io.observe(el);
    });

    return () => io.disconnect();
  }, []);

  return (
    <section className="relative min-h-screen overflow-hidden overflow-x-hidden">

      {/* ===== Background ===== */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-black" />

        <div
          ref={auroraRef}
          className="absolute -inset-[18%] blur-[120px] opacity-50 animate-aurora will-change-transform pointer-events-none"
          style={{
            background:
              "conic-gradient(from 180deg at 50% 50%, rgba(59,130,246,.32), rgba(168,85,247,.32), rgba(236,72,153,.28), rgba(34,197,94,.24), rgba(59,130,246,.32))",
          }}
        />

        <div
          ref={spotlightRef}
          className="absolute inset-0 pointer-events-none transition-all duration-300"
        />

        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_50%,transparent_60%,rgba(0,0,0,0.85)_100%)]" />
      </div>

      {/* ===== Hero ===== */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 lg:px-12 pt-20 md:pt-28 pb-10">

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 reveal fade-up">

          <img
            src={LOGO_URL}
            alt="Tech Neighbourhood"
            className="w-12 h-12 rounded-xl object-cover ring ring-primary/70 ring-offset-2 ring-offset-base-100 shrink-0"
          />

          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold leading-tight">
              <span className="shimmer-text">
                Tech Neighbourhood
              </span>
            </h1>

            <p className="text-base-content/70 mt-1 text-sm sm:text-base">
              Bringing technology professionals and ideas together.
            </p>
          </div>

        </div>

        {/* Intro card */}
        <div className="mt-8 reveal fade-up delay-100">

          <div className="card bg-base-100/70 backdrop-blur border border-base-300/40 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">

            <div className="card-body p-5 sm:p-6 md:p-8">

              <h2 className="card-title text-xl sm:text-2xl md:text-3xl underline-sweep leading-snug">
                A community where technology professionals connect, share perspectives, and grow together.

                <Sparkles className="w-6 h-6 text-warning shrink-0" />
              </h2>

              <p className="text-base-content/70 leading-relaxed mt-3">
                <strong>Tech Neighbourhood</strong> is a community-driven
                platform created for developers, software engineers,
                IT professionals, technology enthusiasts, and everyone
                working in or interested in the tech industry. It provides
                a space to publish ideas, share professional experiences,
                discuss emerging technologies, exchange knowledge, and
                learn from different perspectives. Whether you want to
                share something you have built, discuss an industry trend,
                explain a technical concept, or simply learn from others,
                Tech Neighbourhood brings those conversations together.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <div className="badge badge-primary badge-outline">Tech Community</div>
                <div className="badge badge-secondary badge-outline">Knowledge Sharing</div>
                <div className="badge badge-accent badge-outline">Professional Networking</div>
                <div className="badge badge-info badge-outline">Ideas & Innovation</div>
              </div>

              <div className="card-actions mt-6 flex-col sm:flex-row gap-3">

                <Link to="/dashboard/write-blog" className="w-full sm:w-auto">
                  <button className="btn btn-primary gap-2 w-full hover:shadow-[0_10px_30px_rgba(59,130,246,.25)]">
                    <PenTool className="w-4 h-4" />
                    Share Your Ideas
                  </button>
                </Link>

                <Link to="/blogs" className="w-full sm:w-auto">
                  <button className="btn btn-ghost w-full">
                    Explore the Community
                  </button>
                </Link>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== What is Tech Neighbourhood ===== */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 lg:px-12 pb-12 grid lg:grid-cols-3 gap-6">

        <div className="card bg-base-100/80 backdrop-blur border border-base-300/40 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 lg:col-span-2 reveal fade-left">

          <div className="card-body p-5 sm:p-6 md:p-8">

            <h3 className="card-title text-xl sm:text-2xl underline-sweep">
              What is Tech Neighbourhood?
            </h3>

            <p className="text-base-content/70 leading-relaxed mt-2">
              Tech Neighbourhood is more than a place to publish articles.
              It is a shared space for people across the technology
              ecosystem to express their ideas, exchange practical
              knowledge, and engage in meaningful discussions. From
              students and aspiring developers to experienced engineers,
              IT professionals, founders, and industry specialists,
              everyone has a perspective worth sharing.
            </p>

            <ul className="mt-4 space-y-4 text-base-content/80">

              <li className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-success mt-[2px] shrink-0" />

                <span>
                  <strong>Knowledge without boundaries.</strong>{" "}
                  Share technical insights, tutorials, industry
                  experiences, career lessons, and practical solutions
                  that help others learn.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <Rocket className="w-5 h-5 text-info mt-[2px] shrink-0" />

                <span>
                  <strong>Discover different perspectives.</strong>{" "}
                  Explore ideas from people working with different
                  technologies, companies, roles, and areas of expertise.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <PenTool className="w-5 h-5 text-primary mt-[2px] shrink-0" />

                <span>
                  <strong>Share, discuss, and participate.</strong>{" "}
                  Publish your thoughts, interact with other members,
                  exchange feedback, and become part of conversations
                  that matter to the tech community.
                </span>
              </li>

            </ul>
          </div>
        </div>

        <div className="grid gap-4">

          {[
            {
              title: "A Community of Professionals",
              text: "Connect with developers, engineers, IT professionals, students, and people from across the technology ecosystem.",
            },
            {
              title: "Ideas Worth Sharing",
              text: "Publish your experiences, technical insights, opinions, discoveries, and perspectives with a wider community.",
            },
            {
              title: "Learn Through Interaction",
              text: "Engage with other members, exchange feedback, explore new viewpoints, and grow through shared knowledge.",
            },
          ].map((v, i) => (
            <div
              key={i}
              className="p-5 rounded-xl border border-base-300/50 bg-base-100/70 backdrop-blur hover:border-primary/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 reveal fade-right"
              style={{ animationDelay: `${150 + i * 100}ms` }}
            >
              <p className="font-semibold">{v.title}</p>

              <p className="text-sm text-base-content/70 mt-1 leading-relaxed">
                {v.text}
              </p>
            </div>
          ))}

        </div>
      </div>

      {/* ===== Roadmap ===== */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 lg:px-12 pb-14">

        <div className="card bg-base-100/80 backdrop-blur border border-base-300/40 shadow-xl overflow-hidden reveal scale-in">

          <div className="card-body p-5 sm:p-6 md:p-8">

            <h3 className="card-title text-xl sm:text-2xl underline-sweep">
              Our Vision for the Future
            </h3>

            <p className="text-base-content/70 leading-relaxed mt-2">
              We envision a connected technology community where people
              can learn from one another, contribute meaningful ideas,
              and build valuable professional connections.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5">

              <Phase
                colorClass="text-primary"
                phase="Phase 1"
                title="Establishing the Community"
                text="Build a welcoming platform where people from the technology industry can publish posts, share knowledge, and express their ideas."
              />

              <Phase
                colorClass="text-secondary"
                phase="Phase 2"
                title="Encouraging Interaction"
                text="Make it easier for members to discover relevant discussions, exchange perspectives, and connect through shared interests."
              />

              <Phase
                colorClass="text-accent"
                phase="Phase 3"
                title="Expanding Opportunities"
                text="Grow the ecosystem with richer community features, collaboration opportunities, and resources that support professional growth."
              />

            </div>

          </div>
        </div>
      </div>

      {/* ===== Developer ===== */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 lg:px-12 pb-20">

        <div className="card bg-base-100/80 backdrop-blur border border-base-300/40 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 reveal fade-up">

          <div className="card-body p-5 sm:p-6 md:p-8">

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">

              <div className="avatar shrink-0">
                <div className="w-16 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2 overflow-hidden">
                  <img src={devavatar} alt="Developer" />
                </div>
              </div>

              <div className="min-w-0">

                <h3 className="card-title underline-sweep">
                  About the Developer
                </h3>

                <p className="text-base-content/70 leading-relaxed mt-1">
                  Tech Neighbourhood is built by{" "}
                  <span className="font-semibold">Shivraj</span>,
                  with a vision of creating a space where technology
                  professionals and enthusiasts can share knowledge,
                  express ideas, and connect through meaningful
                  conversations.
                </p>

              </div>
            </div>

            {/* Contact Me Button */}
            <div className="mt-5">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-primary gap-2 w-full sm:w-auto hover:translate-y-[-1px] hover:shadow-lg transition"
              >
                <Mail className="w-5 h-5" />
                Contact Me
              </a>
            </div>

            <p className="mt-4 text-sm text-base-content/60 leading-relaxed">
              Built with the goal of making technology knowledge more
              accessible and creating opportunities for people to learn
              from one another.
            </p>

          </div>
        </div>
      </div>

      {/* ===== CTA ===== */}
      <div className="container mx-auto max-w-7xl px-4 md:px-8 lg:px-12 pb-24">

        <div className="hero rounded-2xl bg-gradient-to-r from-primary/15 via-secondary/15 to-accent/15 border border-base-300/60 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 reveal scale-in delay-150">

          <div className="hero-content text-center w-full px-4">

            <div className="max-w-2xl py-10">

              <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
                Your Ideas Belong in the Conversation.
              </h2>

              <p className="py-4 text-base-content/70 leading-relaxed">
                Join a growing community of technology professionals
                and enthusiasts. Share what you know, discover new
                perspectives, and be part of conversations shaping
                the world of technology.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">

                <Link
                  to="/dashboard/write-blog"
                  className="w-full sm:w-auto"
                >
                  <button className="btn btn-primary gap-2 w-full hover:shadow-[0_10px_30px_rgba(59,130,246,.25)]">
                    <PenTool className="w-4 h-4" />
                    Share Your First Post
                  </button>
                </Link>

                <Link
                  to="/blogs"
                  className="w-full sm:w-auto"
                >
                  <button className="btn btn-ghost w-full">
                    Explore Posts
                  </button>
                </Link>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== CSS ===== */}
      <style>{`

        /* Aurora */
        @keyframes auroraFlow {
          0% {
            transform: translate3d(-3%, -2%, 0) scale(1.04) rotate(0.2deg);
          }

          50% {
            transform: translate3d(3%, 2%, 0) scale(1.07) rotate(-0.2deg);
          }

          100% {
            transform: translate3d(-3%, -2%, 0) scale(1.04) rotate(0.2deg);
          }
        }

        .animate-aurora {
          animation: auroraFlow 30s ease-in-out infinite;
          filter: saturate(1.05);
        }

        /* Gradient title */
        .shimmer-text {
          display: inline-block;
          color: #3b82f6;
          background-image: linear-gradient(
            90deg,
            #3b82f6,
            #a855f7,
            #ec4899,
            #3b82f6
          );
          background-size: 300% 100%;
          background-position: 0% 50%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 8s infinite linear;
        }

        @keyframes shimmer {
          0% {
            background-position: 0% 50%;
          }

          100% {
            background-position: 100% 50%;
          }
        }

        /* Underline sweep */
        .underline-sweep {
          position: relative;
        }

        .underline-sweep::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -6px;
          height: 2px;
          width: 0%;
          background: linear-gradient(
            90deg,
            rgba(59,130,246,.9),
            rgba(168,85,247,.9),
            rgba(236,72,153,.9)
          );
          transition: width .8s ease;
        }

        .reveal.show .underline-sweep::after,
        .underline-sweep:hover::after {
          width: 100%;
        }

        /* Reveal animation */
        .reveal {
          opacity: 0;
          transform: translateY(16px);
        }

        .reveal.show {
          opacity: 1;
          transform: none;
          transition: opacity .7s ease, transform .7s ease;
        }

        .fade-up {
          transform: translateY(18px);
        }

        .fade-left {
          transform: translateX(-22px);
        }

        .fade-right {
          transform: translateX(22px);
        }

        .scale-in {
          transform: scale(.96);
        }

        .fade-up.show,
        .fade-left.show,
        .fade-right.show,
        .scale-in.show {
          transform: none;
        }

        .delay-100 {
          transition-delay: .1s;
        }

        .delay-150 {
          transition-delay: .15s;
        }

        /* Roadmap cards: always visible */
        .phase-card {
          opacity: 1;
          transform: none;
        }

        /* Responsive */
        @media (max-width: 640px) {
          .fade-left,
          .fade-right {
            transform: translateY(12px);
          }

          .fade-left.show,
          .fade-right.show {
            transform: none;
          }

          .scale-in {
            transform: scale(.98);
          }

          .scale-in.show {
            transform: none;
          }

          .shimmer-text {
            font-size: inherit;
            line-height: 1.25;
          }
        }

        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .animate-aurora,
          .shimmer-text {
            animation: none !important;
          }

          .reveal {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
        }

        /* Safety */
        :where(html, body, #root) {
          overflow-x: hidden;
        }

        img {
          max-width: 100%;
          height: auto;
        }

      `}</style>

    </section>
  );
}

/* ===== Phase Component ===== */
function Phase({ colorClass, phase, title, text }) {
  return (
    <div className="phase-card p-5 rounded-xl border border-base-300/60 bg-base-100/70 backdrop-blur hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

      <p className={`text-sm font-semibold ${colorClass}`}>
        {phase}
      </p>

      <p className="mt-1 font-medium">
        {title}
      </p>

      <p className="text-sm text-base-content/70 mt-1 leading-relaxed">
        {text}
      </p>

    </div>
  );
}
