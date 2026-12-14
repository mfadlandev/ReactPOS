import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.jpeg";

export default function Sidebar({ sidebarOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const roleName = user?.role?.name ?? user?.role;
  const isAdminPusat = roleName === "admin_pusat";

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Gagal logout:", error);
      setIsLoggingOut(false);
    }
  };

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
      <nav className="flex flex-col flex-1 min-h-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-3 overflow-y-auto">
        <div className="flex flex-col gap-2">
          {/* Logo dan Judul */}
          <div className="mb-5 mt-2 flex items-center gap-3 px-2">
            <img
              src={logo}
              alt="Logo"
              className="w-12 h-12 object-contain rounded-xl"
            />

            <div>
              <h1 className="font-extrabold text-xl text-gray-800">
                Dashboard <span className="text-blue-600">Admin</span>
              </h1>
            </div>
          </div>

          {/* Menu Navigasi */}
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

        {/* Tombol bagian bawah */}
        <div className="mt-auto flex flex-col gap-2 pt-4">
           {/* Kembali ke Kasir */}
          <Link
            to="/"
            className="px-4 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition duration-200 shadow-sm text-center"
          >
            Kembali ke Kasir
          </Link>
          {/* Logout */}
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full px-4 py-3 rounded-xl bg-red-600 text-sm text-white font-semibold hover:bg-red-700 transition duration-200"
          >
            Logout
          </button>

         
        </div>
      </nav>

      {/* Modal Konfirmasi Logout */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-800">
              Konfirmasi Logout
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Apakah Anda yakin ingin keluar dari akun ini?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoggingOut ? "Keluar..." : "Ya, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
