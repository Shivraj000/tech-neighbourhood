import { ChartColumnBig, SquareUser, Menu, X, LayoutDashboard } from 'lucide-react';
import { LiaCommentSolid } from 'react-icons/lia';
import { FaRegEdit } from 'react-icons/fa';
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

/**
 * TaleBridge — Responsive Sidebar (mobile + desktop)
 * Theme: matches About (DaisyUI tokens + glass/aurora/shimmer)
 * Requirements addressed:
 *  - Small screens: add a "Dashboard" option that opens the drawer
 *  - Desktop: sidebar starts AFTER the navbar and does not overlap it
 *  - Keep the same options/order/labels
 */
const NAVBAR_H_REM = 4; // 4rem (~64px). Adjust if your navbar height differs.

const Sidebar = () => {
  const [open, setOpen] = useState(false);

  // Lock body scroll when drawer is open (mobile polish)
  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => (document.body.style.overflow = prev);
    }
  }, [open]);

  const baseItem =
    'group flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold tracking-tight outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary/50';

  

  const idleItem = 'text-base-content hover:bg-base-200/70 active:bg-base-300/70';

  const iconWrap =
    'grid place-items-center h-10 w-10 md:h-9 md:w-9 rounded-lg border border-base-300 bg-base-100/90 shadow-sm group-hover:shadow group-hover:-translate-y-0.5 transition-all';
const activeItem =
  'bg-base-200 text-primary font-medium rounded-md ring-1 ring-primary/30 dark:bg-base-300 dark:text-primary';

const activeIconWrap =
  'border border-primary/40 bg-base-100 text-primary rounded-md dark:border-primary/40';


  return (
    <>
      {/* === Mobile trigger: "Dashboard" button (opens drawer) === */}
  <button
  type="button"
  onClick={() => setOpen(true)}
  className="md:hidden fixed left-3 top-16 z-40 inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-gradient-to-r from-primary/80 to-secondary/80 px-3 py-2 text-sm font-semibold text-white shadow-md hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 ease-in-out backdrop-blur"
  aria-label="Open Dashboard"
>
  <LayoutDashboard size={18} className="drop-shadow-sm" />
  Dashboard
</button>


      {/* === Backdrop for mobile (below navbar) === */}
      <button
        aria-hidden={!open}
        onClick={() => setOpen(false)}
        className={`md:hidden fixed left-0 right-0 z-40 bg-base-content/50 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        style={{ top: `${NAVBAR_H_REM}rem`, bottom: 0 }}
      />

      {/* === Sidebar shell === */}
      <aside
        role='dialog'
        aria-modal='true'
        aria-labelledby='tb-sidebar-title'
        className={`fixed left-0 z-50 w-[86vw] max-w-[320px] md:w-[280px] transform transition-transform duration-300 md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ top: `${NAVBAR_H_REM}rem`, height: `calc(100vh - ${NAVBAR_H_REM}rem)` }}
      >
        <div className='relative flex h-full flex-col overflow-hidden rounded-r-2xl border border-l-0 border-base-300/60 bg-base-100/80 shadow-2xl backdrop-blur'>
          {/* Aurora ribbon */}
          <div className='pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-[conic-gradient(from_180deg_at_50%_50%,theme(colors.primary/80),theme(colors.secondary/80),theme(colors.accent/80),theme(colors.info/60),theme(colors.primary/80))] animate-aurora' />

          {/* Header (visible md+, visually consistent on mobile as well) */}
          <div className='flex items-center gap-2 px-4 pt-4'>
            <div className='h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-secondary shadow-md' />
            <div>
              <h1 id='tb-sidebar-title' className='text-[15px] font-bold leading-tight'>Tech Neighbouhood</h1>
              <p className='text-[12px] text-base-content/70'>Creator Dashboard</p>
            </div>
            {/* Close button (mobile only) */}
            <button
              type='button'
              onClick={() => setOpen(false)}
              className='ml-auto md:hidden rounded-lg p-2 text-base-content/70 hover:bg-base-200'
              aria-label='Close sidebar'
            >
              <X size={18} />
            </button>
          </div>

          {/* Divider */}
          <div className='my-4 h-px w-full bg-base-300/70' />

          {/* Nav — SAME options/order/labels */}
          <nav className='flex-1 overflow-y-auto px-2 pb-4 md:px-1'>
            <ul className='space-y-1.5'>
              <li>
                <NavLink
                  to='/dashboard/profile'
                  className={({ isActive }) => [baseItem, isActive ? activeItem : idleItem].join(' ')}
                  onClick={() => setOpen(false)}
                >
                  {({ isActive }) => (
                    <>
                      <span className={[iconWrap, isActive ? activeIconWrap : ''].join(' ')}>
                        <SquareUser size={20} className={isActive ? 'text-primary-content' : 'text-base-content/80'} />
                      </span>
                      <span>Profile</span>
                    </>
                  )}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to='/dashboard/your-posts'
                  className={({ isActive }) => [baseItem, isActive ? activeItem : idleItem].join(' ')}
                  onClick={() => setOpen(false)}
                >
                  {({ isActive }) => (
                    <>
                      <span className={[iconWrap, isActive ? activeIconWrap : ''].join(' ')}>
                        <ChartColumnBig size={20} className={isActive ? 'text-primary-content' : 'text-base-content/80'} />
                      </span>
                      <span>Your Posts</span>
                    </>
                  )}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to='/dashboard/comments'
                  className={({ isActive }) => [baseItem, isActive ? activeItem : idleItem].join(' ')}
                  onClick={() => setOpen(false)}
                >
                  {({ isActive }) => (
                    <>
                      <span className={[iconWrap, isActive ? activeIconWrap : ''].join(' ')}>
                        <LiaCommentSolid size={20} className={isActive ? 'text-primary-content' : 'text-base-content/80'} />
                      </span>
                      <span>Comments</span>
                    </>
                  )}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to='/dashboard/write-blog'
                  className={({ isActive }) => [baseItem, isActive ? activeItem : idleItem].join(' ')}
                  onClick={() => setOpen(false)}
                >
                  {({ isActive }) => (
                    <>
                      <span className={[iconWrap, isActive ? activeIconWrap : ''].join(' ')}>
                        <FaRegEdit size={18} className={isActive ? 'text-primary-content' : 'text-base-content/80'} />
                      </span>
                      <span>Create Post</span>
                      <span className='ml-auto rounded-full bg-primary/90 px-2 py-0.5 text-[11px] font-bold text-primary-content shadow-sm group-hover:translate-x-0.5 transition-transform'>New</span>
                    </>
                  )}
                </NavLink>
              </li>
            </ul>
          </nav>

     
          
        </div>
      </aside>

      {/* Local CSS (aurora + shimmer) */}
      <style>{`
        @keyframes auroraFlow { 0% { transform: translate3d(-3%, -2%, 0) scale(1.04) rotate(0.2deg);} 50% { transform: translate3d(3%, 2%, 0) scale(1.07) rotate(-0.2deg);} 100% { transform: translate3d(-3%, -2%, 0) scale(1.04) rotate(0.2deg);} }
        .animate-aurora { animation: auroraFlow 30s ease-in-out infinite; filter: saturate(1.05); }
        .shimmer-text { background: linear-gradient(90deg, var(--fallback-p, oklch(var(--p))), var(--fallback-s, oklch(var(--s))), var(--fallback-a, oklch(var(--a))), var(--fallback-p, oklch(var(--p)))); background-size: 300% 100%; -webkit-background-clip: text; -webkit-text-fill-color: transparent; animation: shimmer 8s infinite linear; }
        @keyframes shimmer { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }
        @media (prefers-reduced-motion: reduce) { .animate-aurora { animation: none !important; } }
      `}</style>
    </>
  );
};

export default Sidebar;