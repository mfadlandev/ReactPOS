import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ sidebarOpen }) {
  const { user } = useAuth();

  const roleName = user?.role?.name ?? user?.role;
  const isAdminPusat = roleName === "admin_pusat";

  return (
    <aside
      className={`
        ${sidebarOpen ? "flex" : "hidden"}
        md:flex
        fixed top-0 left-0 z-40
        w-64 h-dvh
        flex-col
        p-4 pb-[max(1rem,env(safe-area-inset-bottom))]
      `}
    >
      {/* Menu */}
      <nav className="flex flex-col flex-1 min-h-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-3 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <div className="mb-4 mt-2">
            <h1 className="font-extrabold text-xl text-gray-800">
              Dashboard <span className="text-blue-600">Admin</span>
            </h1>
            <p className="text-xs text-gray-400 mt-1 mb-2">
              Multi Outlet Management
            </p>
          </div>

          <Link
            to="/admin"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
          >
            Dashboard
          </Link>

          <Link
            to="/admin/kategori"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
          >
            Kategori
          </Link>

          <Link
            to="/admin/produk"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
          >
            Produk
          </Link>

          <Link
            to="/admin/voucher"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
          >
            Voucher
          </Link>

          {isAdminPusat && (
            <Link
              to="/admin/outlet"
              className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
            >
              Outlet
            </Link>
          )}

          <Link
            to="/admin/transaksi"
            className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
          >
            Transaksi
          </Link>

          {isAdminPusat && (
            <Link
              to="/admin/akun"
              className="hover:bg-blue-50 hover:text-blue-600 p-3 rounded-xl font-medium transition duration-200"
            >
              Akun Outlet
            </Link>
          )}
        </div>

        {/* Kembali ke Kasir - paling bawah */}
        <Link
          to="/"
          className="mt-auto px-4 py-3 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-700 transition duration-200 shadow-sm text-center"
        >
          Kembali ke Kasir
        </Link>
      </nav>
    </aside>
  );
}
