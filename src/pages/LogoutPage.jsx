import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LogoutPage() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Failed to log out", error);
      setIsLoggingOut(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background decoration */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-red-600/15 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/30 mb-5">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M3 10h18M5 10V6l7-3 7 3v4M5 10v10h14V10"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold">
            POS Multi Outlet
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Sistem manajemen penjualan multi outlet
          </p>
        </div>

        {/* Logout Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-7 sm:p-9 text-center">

          <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-red-50 text-red-600 mb-5">
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 012 2v14a2 2 0 01-2 2h-6"
              />
            </svg>
          </div>

          <h2 className="text-2xl font-bold text-slate-800">
            Keluar dari Akun?
          </h2>

          <p className="text-sm text-slate-500 mt-3 leading-relaxed">
            Apakah Anda yakin ingin keluar dari akun?
            Anda perlu login kembali untuk mengakses sistem.
          </p>

          <div className="mt-8 space-y-3">

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-lg shadow-red-600/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoggingOut ? (
                <>
                  <svg
                    className="animate-spin w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z"
                    />
                  </svg>
                  Sedang keluar...
                </>
              ) : (
                "Ya, Keluar dari Akun"
              )}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isLoggingOut}
              className="w-full py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-semibold transition-all disabled:opacity-60"
            >
              Batalkan
            </button>

          </div>

          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} POS Multi Outlet
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}