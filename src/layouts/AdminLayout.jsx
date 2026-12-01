import { Outlet, Navigate, Link } from "react-router-dom";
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
    <div className="flex min-h-screen bg-gray-100">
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
      <div className="flex-1 min-w-0 flex flex-col p-3 md:p-5">
        {/* Header */}
        <header className="bg-white rounded-3xl shadow-sm border border-gray-100 px-5 py-4 flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>

            <p className="text-sm text-gray-400">
              Selamat datang di POS Multi Outlet
            </p>
          </div>

          {/* Bagian kanan header */}
          <div className="flex items-center gap-3">
            {/* Kembali ke kasir */}
            <Link
              to="/"
              className="px-4 py-3 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition duration-200 shadow-sm"
            >
              Kembali ke Kasir
            </Link>

            {/* Mobile button */}
            <button
              className="md:hidden bg-gray-100 hover:bg-gray-200 rounded-xl p-3"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 md:p-7 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
