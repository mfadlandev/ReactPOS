import { Outlet, Navigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user } = useAuth();

  const roleName =
    typeof user?.role === "object" ? user?.role?.name : user?.role;

  if (!user || !["admin_pusat", "admin_outlet"].includes(roleName)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="h-full min-w-0 flex flex-col p-3 md:p-5 md:ml-64 overflow-y-auto">
        {/* Header */}

          {/* Bagian kanan header */}
          <div className="flex items-center gap-3">

            {/* Mobile button */}
            <button
              className="md:hidden bg-gray-100 hover:bg-gray-200 rounded-xl p-3"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>
          </div>

        {/* Page Content - hanya bagian ini yang scroll */}
        <main className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
