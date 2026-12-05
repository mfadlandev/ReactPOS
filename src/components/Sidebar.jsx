import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ sidebarOpen }) {
  const { user } = useAuth();

  const roleName = user?.role?.name ?? user?.role;

  const isAdminPusat = roleName === "admin_pusat";

  return (
    <div
      className={`
        ${sidebarOpen ? "block" : "hidden"}
        md:flex md:flex-col
        w-64 min-h-screen
        bg-gray-50
        p-4
      `}
    >
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <h1 className="font-extrabold text-xl text-gray-800">
          POS <span className="text-blue-600">Admin</span>
        </h1>

        <p className="text-xs text-gray-400 mt-1">Multi Outlet Management</p>
      </div>

      {/* Menu */}
      <nav className="flex flex-col flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-3">
        <div className="flex flex-col gap-2">
          <Link
            to="/admin"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium text-gray-600 transition duration-200"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/kategori"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium text-gray-600 transition duration-200"
          >
            Kategori
          </Link>

          <Link
            to="/admin/produk"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium text-gray-600 transition duration-200"
          >
            Produk
          </Link>

          {/* Khusus admin pusat */}
          {isAdminPusat && (
            <Link
              to="/admin/outlet"
              className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium text-gray-600 transition duration-200"
            >
              Outlet
            </Link>
          )}

          <Link
            to="/admin/transaksi"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium text-gray-600 transition duration-200"
          >
            Transaksi
          </Link>

          {/* Khusus admin pusat */}
          {isAdminPusat && (
            <Link
              to="/admin/akun"
              className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium text-gray-600 transition duration-200"
            >
              Akun Outlet
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
