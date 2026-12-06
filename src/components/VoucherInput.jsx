import { useState } from "react";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import toast from "react-hot-toast";

export default function VoucherInput() {
  const [kodeVoucher, setKodeVoucher] = useState("");
  const [loading, setLoading] = useState(false);

  const { cart, appliedVoucher, terapkanVoucher, hapusVoucher } =
    useContext(CartContext);

  const handleVoucher = async () => {
    if (!kodeVoucher.trim()) {
      toast.error("Masukkan kode voucher terlebih dahulu");
      return;
    }

    if (cart.length === 0) {
      toast.error("Keranjang masih kosong");
      return;
    }

    setLoading(true);

    try {
      const message = await terapkanVoucher(kodeVoucher);
      toast.success(message);
      setKodeVoucher("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Voucher gagal digunakan");
    } finally {
      setLoading(false);
    }
  };

  const handleHapusVoucher = () => {
    hapusVoucher();
    toast.success("Voucher berhasil dibatalkan");
  };

  return (
    <div className="w-full flex gap-2 rounded-2xl mt-3 shadow-xl border border-black/20 px-4 py-2 text-sm font-bold bg-white">
      {appliedVoucher ? (
        <>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <span className="text-green-600 font-bold">
              {appliedVoucher.code}
            </span>
            <span className="text-xs text-gray-500">
              Voucher berhasil digunakan
            </span>
          </div>

          <button
            type="button"
            onClick={handleHapusVoucher}
            className="rounded-2xl bg-red-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-600"
          >
            Batal
          </button>
        </>
      ) : (
        <>
          <input
            type="text"
            value={kodeVoucher}
            onChange={(e) => setKodeVoucher(e.target.value.toUpperCase())}
            placeholder="Masukkan kode voucher"
            className="flex-1 min-w-0 rounded-2xl border border-black/20 bg-gray-50 px-4 py-2.5 text-sm font-medium uppercase focus:outline-none focus:ring-2 focus:ring-blue-200"
          />

          <button
            type="button"
            onClick={handleVoucher}
            disabled={loading}
            className="rounded-2xl bg-gray-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-gray-700 disabled:opacity-50"
          >
            {loading ? "Memeriksa..." : "Pakai"}
          </button>
        </>
      )}
    </div>
  );
}
