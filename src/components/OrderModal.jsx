import { useContext, useEffect, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useTransactions } from "../context/TransactionContext";
import Receipt from "../components/Receipt";
import toast from "react-hot-toast";
import { createPortal } from "react-dom";

export default function OrderModal({ onClose, nama, tipe, onOrder }) {
  const { cart, subtotal, appliedVoucher, discountAmount, clearCart } =
    useContext(CartContext);

  const { usePaymentStatus } = useTransactions();

  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [qrisData, setQrisData] = useState(null);
  const [transactionId, setTransactionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  // Cek status pembayaran dari database Laravel
  const {
    data: paymentTransaction,
    isLoading: checkingPayment,
    isError: paymentError,
  } = usePaymentStatus(transactionId);

  const paymentStatus = (
    paymentTransaction?.status ??
    paymentTransaction?.transaction_status ??
    paymentTransaction?.payment_status ??
    ""
  ).toLowerCase();

  const isPaid = paymentStatus === "settlement";

  const isFailed = ["expire", "deny", "cancel", "refund"].includes(
    paymentStatus,
  );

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

  // Menyiapkan data struk sebelum membuka Print Preview
  const handlePrintReceipt = (transaction, method, paid, changeAmount) => {
    setReceiptData({
      transaction,
      cart: cart.map((item) => ({ ...item })),
      subtotal,
      discountAmount,
      total,
      nama,
      tipe,
      paymentMethod: method,
      paidAmount: paid,
      change: changeAmount,
    });
  };

  // Cetak setelah Receipt selesai dirender
  useEffect(() => {
    if (!receiptData) return;

    const timer = setTimeout(() => {
      window.print();
    }, 300);

    return () => clearTimeout(timer);
  }, [receiptData]);

  // Bersihkan setelah dialog print ditutup
  useEffect(() => {
    if (!receiptData) return;

    const handleAfterPrint = () => {
      clearCart();
      onClose();
      setReceiptData(null);
    };

    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [receiptData, clearCart, onClose]);

  const handleSubmit = async () => {
    if (loading) return;

    if (paymentMethod === "cash" && bayar < total) {
      toast.error("Uang yang diterima masih kurang.");
      return;
    }

    const orderData = {
      customer_name: String(nama || "").trim() || null,
      order_type: tipe,
      payment_method: paymentMethod,
      paid_amount: paymentMethod === "cash" ? bayar : 0,
      change_amount: paymentMethod === "cash" ? change : 0,
      subtotal,
      discount_amount: discountAmount,
      total,
      details: cart.map((item) => ({
        product_id: item.id,
        quantity: item.jumlah,
      })),
      voucher: appliedVoucher,
    };

    try {
      setLoading(true);

      const response = await onOrder(orderData);

      if (paymentMethod === "qris") {
        const payment = response?.payment;

        if (!payment?.qr_url) {
          toast.error("QRIS tidak ditemukan dari respons server.");
          return;
        }

        const id = response?.data?.transaction_id;

        if (!id) {
          toast.error("ID transaksi tidak ditemukan.");
          return;
        }

        setQrisData(payment);
        setTransactionId(id);

        toast.success("QRIS berhasil dibuat. Silakan lakukan pembayaran.");
        return;
      }

      toast.success("Transaksi berhasil.");

      handlePrintReceipt(response?.data, "cash", bayar, change);
    } catch (error) {
      console.error("Order error:", error);

      toast.error(
        error?.response?.data?.message || "Transaksi gagal diproses.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0 && !receiptData) return null;

  return (
    <>
      {/* Modal transaksi */}
      {!receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden">
          <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white pb-5 shadow-2xl">
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-800">Struk Pesanan</h2>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-lg px-2 text-2xl font-bold text-gray-500 hover:bg-gray-100 hover:text-black"
              >
                ×
              </button>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_auto] overflow-y-auto md:grid-cols-[1fr_1fr] md:grid-rows-1">
              {/* Kiri */}
              <div className="flex min-h-0 flex-col border-b border-gray-100 p-6 md:border-b-0 md:border-r">
                <section className="shrink-0">
                  <p className="text-sm text-gray-400">Nama Pelanggan</p>

                  <p className="text-lg font-semibold text-gray-800">
                    {nama || "Pelanggan Umum"}
                  </p>

                  <p className="mt-1 text-sm font-medium text-gray-500">
                    {tipe}
                  </p>
                </section>

                <div className="my-5 shrink-0 border-t border-gray-200" />

                <section className="flex min-h-full flex-1 flex-col">
                  <div className="mb-4 flex shrink-0 items-center justify-between">
                    <h3 className="font-bold text-gray-800">Detail Pesanan</h3>

                    <span className="text-xs text-gray-400">
                      {cart.length} jenis produk
                    </span>
                  </div>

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

              {/* Kanan */}
              <div className="flex flex-col justify-between gap-6 bg-gray-50/70 p-6">
                <div className="space-y-5">
                  {/* Ringkasan */}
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
                  {!qrisData && (
                    <section>
                      <h3 className="mb-3 font-bold text-gray-800">
                        Metode Pembayaran
                      </h3>

                      <select
                        value={paymentMethod}
                        onChange={(e) => {
                          setPaymentMethod(e.target.value);
                          setPaidAmount("");
                        }}
                        disabled={loading}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-blue-500"
                      >
                        <option value="cash">Cash</option>
                        <option value="qris">QRIS</option>
                      </select>
                    </section>
                  )}

                  {/* Cash */}
                  {paymentMethod === "cash" && !qrisData && (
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
                          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-lg font-bold outline-none focus:border-blue-500"
                        />
                      </section>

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

                      <section className="rounded-xl border border-gray-200 bg-white p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-800">
                            Kembalian
                          </span>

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

                  {/* QRIS */}
                  {paymentMethod === "qris" && (
                    <section className="rounded-xl border border-gray-200 bg-white p-4 text-center">
                      {!qrisData ? (
                        <>
                          <div className="flex h-32 items-center justify-center rounded-xl bg-gray-100">
                            <span className="text-sm text-gray-400">
                              QRIS akan dibuat oleh Midtrans
                            </span>
                          </div>

                          <p className="mt-3 font-semibold text-gray-800">
                            Pembayaran QRIS
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            Tekan tombol di bawah untuk membuat QRIS.
                          </p>
                        </>
                      ) : (
                        <>
                          {!isPaid && !isFailed && (
                            <div className="flex justify-center">
                              <img
                                src={qrisData.qr_url}
                                alt="QRIS Pembayaran"
                                className="h-80 w-80 object-contain"
                              />
                            </div>
                          )}

                          {isPaid ? (
                            <div className="rounded-xl bg-green-50 p-5">
                              <div className="text-4xl text-green-600">✓</div>

                              <p className="mt-2 text-lg font-bold text-green-700">
                                Pembayaran Berhasil!
                              </p>

                              <p className="mt-1 text-sm text-green-600">
                                Transaksi sudah berhasil dibayar.
                              </p>
                            </div>
                          ) : isFailed ? (
                            <div className="rounded-xl bg-red-50 p-5">
                              <p className="text-lg font-bold text-red-700">
                                {paymentStatus === "expire"
                                  ? "QRIS Kedaluwarsa"
                                  : paymentStatus === "refund"
                                    ? "Pembayaran Dikembalikan"
                                    : "Pembayaran Gagal"}
                              </p>

                              <p className="mt-1 text-sm text-red-600">
                                Status pembayaran: {paymentStatus}
                              </p>
                            </div>
                          ) : (
                            <>
                              <p className="mt-3 font-bold text-gray-800">
                                Menunggu Pembayaran
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                Silakan scan QRIS menggunakan aplikasi
                                pembayaran.
                              </p>

                              <p className="mt-3 text-sm font-bold text-blue-600">
                                {formatRupiah(total)}
                              </p>

                              <p className="mt-3 text-xs text-gray-400">
                                {checkingPayment
                                  ? "Memeriksa status pembayaran..."
                                  : paymentError
                                    ? "Gagal memeriksa status. Akan dicoba kembali."
                                    : "Status pembayaran diperiksa otomatis."}
                              </p>
                            </>
                          )}
                        </>
                      )}
                    </section>
                  )}
                </div>

                {/* Tombol */}
                {!qrisData && (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={
                      loading || (paymentMethod === "cash" && bayar < total)
                    }
                    className="w-full rounded-2xl bg-blue-600 px-5 py-4 font-bold text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {loading
                      ? "Memproses..."
                      : paymentMethod === "cash"
                        ? "Order & Cetak Struk"
                        : "Buat QRIS"}
                  </button>
                )}

                {qrisData && (
                  <button
                    type="button"
                    onClick={() => {
                      if (isPaid) {
                        handlePrintReceipt(
                          paymentTransaction?.data ?? paymentTransaction,
                          "qris",
                          0,
                          0,
                        );
                      } else {
                        onClose();
                      }
                    }}
                    className={`w-full rounded-2xl px-5 py-4 font-bold transition ${
                      isPaid
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {isPaid ? "Cetak Struk" : "Tutup"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Komponen khusus cetak */}
      <Receipt
        transaction={receiptData?.transaction}
        cart={receiptData?.cart || []}
        subtotal={receiptData?.subtotal || 0}
        discountAmount={receiptData?.discountAmount || 0}
        total={receiptData?.total || 0}
        nama={receiptData?.nama}
        tipe={receiptData?.tipe}
        paymentMethod={receiptData?.paymentMethod}
        paidAmount={receiptData?.paidAmount || 0}
        change={receiptData?.change || 0}
      />
    </>
  );
}
