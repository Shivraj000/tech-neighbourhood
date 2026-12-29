
import React from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

const Hero = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <>
      <style>{`
        .tech-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 75% 45%, rgba(79, 70, 229, 0.16), transparent 45%),
            radial-gradient(ellipse at 15% 80%, rgba(14, 165, 233, 0.12), transparent 40%),
            #080c1b;
        }

        .tech-grid {
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: 0.18;
          background-image:
            linear-gradient(rgba(129, 140, 248, 0.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(129, 140, 248, 0.15) 1px, transparent 1px);
          background-size: 55px 55px;
          mask-image: linear-gradient(to bottom, transparent, black 25%, black 75%, transparent);
        }

        .tech-glow {
          position: absolute;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.3;
          pointer-events: none;
          animation: glowPulse 7s ease-in-out infinite alternate;
        }

        .glow-one {
          background: #6366f1;
          top: -180px;
          right: 5%;
        }

        .glow-two {
          background: #06b6d4;
          bottom: -220px;
          left: 5%;
          animation-delay: 2s;
        }

        .tech-visual {
          position: relative;
          width: min(100%, 520px);
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1000px;
        }

        .orb-core {
          position: relative;
          width: 185px;
          height: 185px;
          border-radius: 50%;
          background:
            radial-gradient(circle at 30% 25%, #ffffff 0%, #a5b4fc 5%, transparent 20%),
            radial-gradient(circle at 35% 30%, #818cf8, #6366f1 28%, #312e81 65%, #080c1b 100%);
          box-shadow:
            0 0 35px rgba(99, 102, 241, 0.7),
            0 0 90px rgba(79, 70, 229, 0.5),
            inset -20px -20px 45px rgba(0, 0, 0, 0.65),
            inset 10px 10px 35px rgba(255, 255, 255, 0.3);
          animation: coreFloat 5s ease-in-out infinite;
          z-index: 3;
        }

        .orb-core::before {
          content: "";
          position: absolute;
          inset: 20%;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(255,255,255,.4), transparent 65%);
          filter: blur(8px);
        }

        .orbit {
          position: absolute;
          width: 340px;
          height: 125px;
          border: 1px solid rgba(129, 140, 248, 0.7);
          border-radius: 50%;
          transform-style: preserve-3d;
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.15);
        }

        .orbit-one {
          transform: rotate(-30deg) rotateX(65deg);
          animation: orbitOne 12s linear infinite;
        }

        .orbit-two {
          width: 390px;
          height: 155px;
          transform: rotate(55deg) rotateX(65deg);
          border-color: rgba(34, 211, 238, 0.65);
          animation: orbitTwo 15s linear infinite;
        }

        .orbit-three {
          width: 300px;
          height: 300px;
          border-color: rgba(192, 132, 252, 0.4);
          transform: rotateX(65deg) rotateY(35deg);
          animation: orbitThree 18s linear infinite;
        }

        .orbit-dot {
          position: absolute;
          width: 12px;
          height: 12px;
          top: 50%;
          left: -5px;
          border-radius: 50%;
          background: #67e8f9;
          box-shadow: 0 0 15px #22d3ee, 0 0 30px #22d3ee;
        }

        .orbit-two .orbit-dot {
          background: #c084fc;
          box-shadow: 0 0 15px #c084fc, 0 0 30px #a855f7;
        }

        .floating-card {
          position: absolute;
          z-index: 5;
          width: 65px;
          height: 65px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 18px;
          background: linear-gradient(135deg, rgba(255,255,255,.15), rgba(99,102,241,.12));
          backdrop-filter: blur(12px);
          box-shadow: 0 10px 35px rgba(0,0,0,.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 27px;
          animation: cardFloat 5s ease-in-out infinite;
        }

        .card-one {
          top: 17%;
          right: 12%;
        }

        .card-two {
          bottom: 17%;
          left: 9%;
          animation-delay: -2s;
        }

        .card-three {
          top: 48%;
          right: 0;
          animation-delay: -3.5s;
        }

        .particle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: #a5b4fc;
          border-radius: 50%;
          box-shadow: 0 0 12px #818cf8;
          animation: particleFloat 5s ease-in-out infinite;
        }

        .particle:nth-child(2) { top: 15%; left: 25%; animation-delay: -1s; }
        .particle:nth-child(3) { top: 75%; right: 20%; animation-delay: -2s; }
        .particle:nth-child(4) { bottom: 20%; left: 35%; animation-delay: -3s; }
        .particle:nth-child(5) { top: 30%; right: 15%; animation-delay: -4s; }
        .particle:nth-child(6) { top: 60%; left: 15%; animation-delay: -2s; }
        .particle:nth-child(7) { top: 10%; right: 40%; animation-delay: -3s; }

        .hero-heading {
          background: linear-gradient(
            110deg,
            #ffffff 0%,
            #c7d2fe 35%,
            #a78bfa 65%,
            #67e8f9 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-button {
          transition: all .3s ease;
        }

        .hero-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 30px rgba(99, 102, 241, .35);
        }

        @keyframes coreFloat {
          0%, 100% { transform: translateY(0) rotateY(0deg); }
          50% { transform: translateY(-18px) rotateY(15deg); }
        }

        @keyframes orbitOne {
          from { transform: rotate(-30deg) rotateX(65deg) rotateZ(0deg); }
          to { transform: rotate(-30deg) rotateX(65deg) rotateZ(360deg); }
        }

        @keyframes orbitTwo {
          from { transform: rotate(55deg) rotateX(65deg) rotateZ(0deg); }
          to { transform: rotate(55deg) rotateX(65deg) rotateZ(-360deg); }
        }

        @keyframes orbitThree {
          from { transform: rotateX(65deg) rotateY(35deg) rotateZ(0deg); }
          to { transform: rotateX(65deg) rotateY(35deg) rotateZ(360deg); }
        }

        @keyframes cardFloat {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-16px) rotate(8deg); }
        }

        @keyframes particleFloat {
          0%, 100% { opacity: .25; transform: translateY(0) scale(.8); }
          50% { opacity: 1; transform: translateY(-22px) scale(1.5); }
        }

        @keyframes glowPulse {
          from { transform: scale(.85); opacity: .2; }
          to { transform: scale(1.15); opacity: .4; }
        }

        /* MOBILE: ORIGINAL STYLING PRESERVED */
        @media (max-width: 768px) {
          .tech-hero > .max-w-7xl {
            min-height: calc(100svh - 96px);
          }

          .hero-visual-wrap {
            position: absolute;
            inset: -48px -16px;
            width: auto;
            height: auto;
            display: flex;
            justify-content: center;
            align-items: center;
            opacity: 0.20;
            pointer-events: none;
            z-index: 0;
          }

          .tech-visual {
            max-width: 390px;
            margin: 0 auto;
          }

          .orb-core {
            width: 135px;
            height: 135px;
          }

          .orbit-one {
            width: 260px;
            height: 100px;
          }

          .orbit-two {
            width: 290px;
            height: 120px;
          }

          .orbit-three {
            width: 230px;
            height: 230px;
          }

          .floating-card {
            width: 48px;
            height: 48px;
            font-size: 21px;
            border-radius: 14px;
          }
        }

        @media (max-width: 380px) {
          .tech-visual {
            transform: scale(.88);
            margin-top: -15px;
            margin-bottom: -15px;
          }
        }

        /* DESKTOP: FIT HERO INTO THE AVAILABLE VIEWPORT */
        @media (min-width: 769px) {
          .tech-hero > .max-w-7xl {
            min-height: calc(100svh - 80px);
            padding-top: 16px;
            padding-bottom: 16px;
            gap: 16px;
          }

          .hero-visual-wrap {
            width: 50%;
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
          }

          .tech-visual {
            max-width: 440px;
          }

          .hero-copy .hero-badge {
            margin-bottom: 16px;
          }

          .hero-copy .hero-heading {
            margin-bottom: 16px;
          }

          .hero-copy .hero-description {
            margin-bottom: 20px;
          }

          .hero-copy .hero-button {
            padding: 11px 22px;
            font-size: 14px;
          }
        }

        /* SHORT DESKTOP SCREENS */
        @media (min-width: 769px) and (max-height: 800px) {
          .tech-hero > .max-w-7xl {
            min-height: calc(100svh - 80px);
            padding-top: 8px;
            padding-bottom: 8px;
          }

          .tech-visual {
            max-width: 390px;
          }

          .hero-copy .hero-heading {
            font-size: clamp(2.5rem, 4.5vw, 4rem);
            line-height: 1.08;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .tech-hero *,
          .tech-hero *::before,
          .tech-hero *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <section className="tech-hero relative px-4 md:px-8 lg:px-12 text-white">
        <div className="tech-grid" />
        <div className="tech-glow glow-one" />
        <div className="tech-glow glow-two" />

        <div className="max-w-7xl mx-auto min-h-[700px] md:min-h-[650px] flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8 py-12 md:py-10 relative">

          {/* TEXT SECTION */}
          <div className="hero-copy w-full md:w-1/2 text-center md:text-left z-10">

            <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full border border-indigo-400/30 bg-indigo-500/10 text-indigo-200 text-sm">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Where Tech Minds Connect
            </div>

            <h1 className="hero-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.12] mb-6">
              Discover Technology, One Story at a Time.
            </h1>

            <p className="hero-description text-base sm:text-lg md:text-xl text-slate-300 mb-8 max-w-xl mx-auto md:mx-0 leading-relaxed">
              Explore ideas, share knowledge, and connect with curious minds.
              Your space to discover the ever-evolving world of technology.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center md:justify-start">

              <Link
                to={user ? "/dashboard/write-blog" : "/login"}
                state={
                  user
                    ? undefined
                    : {
                        from: "/dashboard/write-blog",
                        message: "To write or publish blogs, please log in or sign up first."
                      }
                }
                className="w-full sm:w-auto"
              >
                <button className="hero-button w-full px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 shadow-lg shadow-indigo-900/40">
                  Get Started →
                </button>
              </Link>

              <Link to="/about" className="w-full sm:w-auto">
                <button className="hero-button w-full px-8 py-3.5 rounded-xl font-semibold border border-white/20 bg-white/5 hover:bg-white/10 backdrop-blur-md text-white">
                  Learn More
                </button>
              </Link>

            </div>
          </div>

          {/* ANIMATED 3D VISUAL */}
          <div className="hero-visual-wrap md:w-1/2 flex justify-center items-center relative z-0">

            <div className="tech-visual">

              <div className="particle" />
              <div className="particle" />
              <div className="particle" />
              <div className="particle" />
              <div className="particle" />
              <div className="particle" />
              <div className="particle" />

              <div className="orb-core" />

              <div className="orbit orbit-one">
                <span className="orbit-dot" />
              </div>

              <div className="orbit orbit-two">
                <span className="orbit-dot" />
              </div>

              <div className="orbit orbit-three" />

              <div className="floating-card card-one">✦</div>
              <div className="floating-card card-two">⌘</div>
              <div className="floating-card card-three">✧</div>

            </div>
          </div>

        </div>
      </section>
    </>
  );
};

export default Hero;
