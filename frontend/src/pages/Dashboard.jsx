
import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const Dashboard = () => {
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />

      {/* Sidebar space on desktop */}
      <div className="hidden md:block w-[280px] shrink-0" />

      {/* Keep original positioning for dashboard pages */}
      <main className="flex-1 min-w-0 w-full min-h-screen overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};

export default Dashboard;
