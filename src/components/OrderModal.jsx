import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";

export default function OrderModal({ onClose, nama, tipe, onOrder }) {
  const { cart, subtotal, appliedVoucher, discountAmount } =
    useContext(CartContext);

  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [qrisData, setQrisData] = useState(null);

  const total = Math.max(0, subtotal - discountAmount);
  const bayar = Number(paidAmount || 0);
  const change = Math.max(0, bayar - total);

  const formatRupiah = (value) => {
    return Number(value).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });
  };

  const handleNominal = (nominal) => {
    setPaidAmount(String(nominal));
  };

  const handleSubmit = () => {
    if (paymentMethod === "cash" && bayar < total) return;

    // QRIS belum boleh dianggap lunas sebelum pembayaran diverifikasi backend.
    if (paymentMethod === "qris") {
      setQrisData(true);
      return;
    }

    const orderData = {
      customer_type: tipe,
      customer_name: String(nama || "").trim() || null,
      payment_method: paymentMethod,
      paid_amount: bayar,
      change_amount: change,
      subtotal,
      discount_amount: discountAmount,
      total,
      items: cart,
      voucher: appliedVoucher,
    };

    if (onOrder) {
      onOrder(orderData);
    }
  };

  if (cart.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="relative flex max-h-[92vh] w-full max-w-5xl pb-5 flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-800">Struk Pesanan</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 text-2xl font-bold text-gray-500 hover:bg-gray-100 hover:text-black"
          >
            ×
          </button>
        </div>

        {/* Isi Modal */}
        <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_auto] overflow-y-auto md:grid-cols-[1.3fr_0.9fr] md:grid-rows-1">
          {/* BAGIAN KIRI */}
          <div className="flex min-h-0 flex-col border-b border-gray-100 p-6 md:border-b-0 md:border-r">
            {/* Informasi Pelanggan */}
            <section className="shrink-0">
              <p className="text-sm text-gray-400">Nama Pelanggan</p>

              <p className="text-lg font-semibold text-gray-800">
                {nama || "Pelanggan Umum"}
              </p>

              <p className="mt-1 text-sm font-medium text-gray-500">{tipe}</p>
            </section>

            <div className="my-5 shrink-0 border-t border-gray-200" />

            {/* Detail Pesanan */}
            <section className="flex min-h-full flex-1 flex-col">
              <div className="mb-4 flex shrink-0 items-center justify-between">
                <h3 className="font-bold text-gray-800">Detail Pesanan</h3>

                <span className="text-xs text-gray-400">
                  {cart.length} jenis produk
                </span>
              </div>

              {/* Daftar Produk Scroll */}
              <div className="max-h-[40vh] space-y-4 overflow-y-auto pr-2 md:max-h-none md:flex-1">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-gray-800">
                        {item.name} x{item.jumlah}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {formatRupiah(item.price)} / produk
                      </p>
                    </div>

                    <p className="shrink-0 font-medium text-gray-800">
                      {formatRupiah(Number(item.price) * item.jumlah)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* BAGIAN KANAN */}
          <div className="flex flex-col justify-between gap-6 bg-gray-50/70 p-6">
            <div className="space-y-5">
              {/* Ringkasan Pembayaran */}
              <section className="space-y-3">
                <h3 className="font-bold text-gray-800">
                  Ringkasan Pembayaran
                </h3>

                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>

                {appliedVoucher && (
                  <div className="flex justify-between gap-3 text-sm text-green-600">
                    <div>
                      <p className="font-semibold">
                        Voucher {appliedVoucher.code}
                      </p>
                      <p className="text-xs">Diskon voucher</p>
                    </div>

                    <span className="shrink-0 font-semibold">
                      - {formatRupiah(discountAmount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>{formatRupiah(total)}</span>
                </div>
              </section>

              <div className="border-t border-gray-200" />

              {/* Metode Pembayaran */}
              <section>
                <h3 className="mb-3 font-bold text-gray-800">
                  Metode Pembayaran
                </h3>

                <select
                  value={paymentMethod}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value);
                    setPaidAmount("");
                    setQrisData(null);
                  }}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500"
                >
                  <option value="cash">Cash</option>
                  <option value="qris">QRIS</option>
                </select>
              </section>

              {/* Pembayaran Cash */}
              {paymentMethod === "cash" && (
                <>
                  <section>
                    <h3 className="mb-3 font-bold text-gray-800">
                      Uang Diterima
                    </h3>

                    <input
                      type="number"
                      min="0"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      placeholder="Masukkan nominal uang"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-lg font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </section>

                  {/* Pecahan Uang */}
                  <section>
                    <p className="mb-3 text-sm font-semibold text-gray-600">
                      Nominal Cepat
                    </p>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleNominal(total)}
                        className="rounded-xl border border-blue-200 bg-blue-50 px-2 py-3 text-xs font-bold text-blue-600 hover:bg-blue-100"
                      >
                        Uang Pas
                      </button>

                      {[10000, 20000, 50000, 100000].map((nominal) => (
                        <button
                          key={nominal}
                          type="button"
                          onClick={() => handleNominal(nominal)}
                          className="rounded-xl border border-gray-200 bg-white px-2 py-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                          {formatRupiah(nominal)}
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Kembalian */}
                  <section className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-800">Kembalian</span>

                      <span
                        className={`text-lg font-bold ${
                          bayar >= total ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {formatRupiah(change)}
                      </span>
                    </div>

                    {bayar > 0 && bayar < total && (
                      <p className="mt-2 text-xs text-red-500">
                        Uang yang diterima masih kurang.
                      </p>
                    )}
                  </section>
                </>
              )}

              {/* Pembayaran QRIS */}
              {paymentMethod === "qris" && (
                <section className="rounded-xl border border-gray-200 bg-white p-4 text-center">
                  {!qrisData ? (
                    <>
                      <div className="flex justify-center">
                        <div className="flex h-32 w-32 items-center justify-center rounded-xl bg-gray-100">
                          <span className="text-sm text-gray-400">QRIS</span>
                        </div>
                      </div>

                      <p className="mt-3 font-semibold text-gray-800">
                        Pembayaran QRIS
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Tekan Tampilkan QRIS untuk membuat pembayaran.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex h-32 items-center justify-center rounded-xl bg-gray-100">
                        <p className="text-sm text-gray-400">
                          QRIS belum terhubung ke Midtrans
                        </p>
                      </div>

                      <p className="mt-3 font-bold text-gray-800">
                        Menunggu Pembayaran
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Tampilan ini masih simulasi. Belum ada pembayaran yang
                        diproses.
                      </p>
                    </>
                  )}
                </section>
              )}
            </div>

            {/* Tombol Order */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={paymentMethod === "cash" && bayar < total}
              className="w-full rounded-2xl bg-blue-600 px-5 py-4 font-bold text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {paymentMethod === "cash"
                ? "Order & Cetak Struk"
                : qrisData
                  ? "Menunggu Pembayaran"
                  : "Tampilkan QRIS"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
