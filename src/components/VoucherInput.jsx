import { useState } from "react";

export default function VoucherInput() {
  const [kodeVoucher, setKodeVoucher] = useState("");

  const handleVoucher = () => {
    if (!kodeVoucher.trim()) {
      alert("Masukkan kode voucher terlebih dahulu");
      return;
    }

    alert(`Kode voucher ${kodeVoucher} berhasil dimasukkan`);
  };

  return (
    <div className="w-full flex gap-3 rounded-2xl mt-3 shadow-xl border border-black/20 px-4 py-2 text-sm font-bold cursor-pointer bg-white">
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
        className="rounded-2xl bg-gray-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-gray-700"
      >
        Pakai
      </button>
    </div>
  );
}
