import { useContext, useRef, useState } from "react";
import { CartContext } from "../context/CartContext";
import { useTransactions } from "../context/TransactionContext";

export default function Cart() {
  const { cart, tambahCart, kurangCart, ubahJumlah, hapusCart, clearCart } =
    useContext(CartContext);

  const {
    transactions,
    transactionParams,
    setTransactionParams,
    getTransactionById,
    isLoading,
  } = useTransactions();

  const [showHistory, setShowHistory] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // State konfirmasi clear keranjang
  const [showConfirm, setShowConfirm] = useState(false);

  const previousParams = useRef(null);

  // Tanggal lokal YYYY-MM-DD
  const today = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Format rupiah
  const formatRupiah = (value) =>
    `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

  // Format tanggal
  const formatDate = (value) =>
    new Date(value).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // Buka riwayat transaksi hari ini
  const openHistory = () => {
    previousParams.current = transactionParams;

    setSelectedTransaction(null);
    setShowHistory(true);

    setTransactionParams({
      ...transactionParams,
      page: 1,
      limit: 100,
      keyword: "",
      start_date: today(),
      end_date: today(),
    });
  };

  // Tutup riwayat
  const closeHistory = () => {
    setShowHistory(false);
    setSelectedTransaction(null);

    if (previousParams.current) {
      setTransactionParams(previousParams.current);
      previousParams.current = null;
    }
  };

  // Ambil detail transaksi
  const openDetail = async (id) => {
    try {
      setLoadingDetail(true);

      const data = await getTransactionById(id);

      setSelectedTransaction(data);
    } catch (error) {
      console.error("Gagal mengambil detail transaksi:", error);
      alert("Gagal mengambil detail transaksi.");
    } finally {
      setLoadingDetail(false);
    }
  };

  // Konfirmasi clear keranjang
  const handleClearCart = () => {
    clearCart();
    setShowConfirm(false);
  };

  const detailItems = selectedTransaction?.details || [];

  return (
    <>
      {/* KERANJANG */}
      <div className="flex-1 h-screen max-h-screen rounded-3xl shadow-xl border border-black/20 p-4 overflow-y-auto">
        <div className="max-h-40">
          {/* Tombol Riwayat dan Clear */}
          <div className="flex items-end justify-between mb-3 shrink-0">
            <button
              onClick={openHistory}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Riwayat Transaksi
            </button>

            {cart.length > 0 && (
              <button
                onClick={() => setShowConfirm(true)}
                className="text-sm font-semibold text-white hover:bg-red-600 border rounded-xl p-2 bg-red-500 transition"
              >
                Clear Keranjang
              </button>
            )}
          </div>

          {cart.length > 0 ? (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-1 py-2.5 border-b border-black/10 last:border-none"
              >
                {/* Nama dan harga */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{item.name}</p>

                  <p className="text-xs text-gray-400">
                    {formatRupiah(item.price)}
                  </p>
                </div>

                {/* Qty */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => kurangCart(item.id)}
                    className="w-7 h-7 rounded-full border border-black/20 hover:bg-gray-200 font-bold"
                  >
                    -
                  </button>

                  <input
                    type="number"
                    min="1"
                    value={item.jumlah}
                    onChange={(e) => ubahJumlah(item.id, e.target.value)}
                    className="w-12 h-8 text-center font-bold border border-black/20 rounded-lg outline-none focus:border-blue-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />

                  <button
                    onClick={() => tambahCart(item)}
                    className="w-7 h-7 rounded-full border border-black/20 hover:bg-gray-200 font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Total */}
                <div className="text-right w-24 shrink-0">
                  <p className="font-bold text-sm">
                    {formatRupiah(item.price * item.jumlah)}
                  </p>
                </div>

                {/* Hapus produk */}
                <button
                  onClick={() => hapusCart(item.id)}
                  title="Hapus produk"
                  className="text-red-500 hover:text-red-700 text-lg shrink-0"
                >
                  🗑
                </button>
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center py-16">
              <p className="text-sm text-gray-400">Belum ada item dipilih</p>
            </div>
          )}
        </div>
      </div>

      {/* MODAL KONFIRMASI CLEAR KERANJANG */}
      {showConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-3xl">🗑️</span>
              </div>
            </div>

            {/* Judul dan pesan */}
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Kosongkan Keranjang?
              </h2>

              <p className="text-sm text-gray-500 mt-2">
                Apakah kamu yakin ingin menghapus semua produk dari keranjang?
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            {/* Tombol */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100 transition"
              >
                Batal
              </button>

              <button
                onClick={handleClearCart}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition"
              >
                Ya, Kosongkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RIWAYAT TRANSAKSI */}
      {showHistory && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[85vh] rounded-2xl shadow-xl flex flex-col overflow-hidden">
            {/* HEADER */}
            <div className="flex items-center justify-between p-5 border-b">
              <div>
                <h2 className="text-lg font-bold">
                  {selectedTransaction
                    ? "Detail Transaksi"
                    : "Riwayat Transaksi"}
                </h2>

                <p className="text-sm text-gray-500">
                  {selectedTransaction
                    ? selectedTransaction.invoice_number
                    : `Transaksi tanggal ${today()}`}
                </p>
              </div>

              <button
                onClick={
                  selectedTransaction
                    ? () => setSelectedTransaction(null)
                    : closeHistory
                }
                className="text-gray-500 hover:text-red-500 text-2xl"
              >
                ×
              </button>
            </div>

            {/* ISI MODAL */}
            <div className="p-5 overflow-y-auto">
              {/* DETAIL TRANSAKSI */}
              {selectedTransaction ? (
                <>
                  {/* Informasi transaksi */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3">
                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">Invoice</span>
                      <span className="font-semibold text-right">
                        {selectedTransaction.invoice_number}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">Nama Pelanggan</span>
                      <span className="font-semibold text-right">
                        {selectedTransaction.customer_name || "Pelanggan Umum"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">Tipe Order</span>
                      <span className="font-semibold text-right">
                        {selectedTransaction.order_type || "-"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">Tanggal</span>
                      <span className="text-right">
                        {formatDate(selectedTransaction.created_at)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">Metode Pembayaran</span>
                      <span className="font-semibold uppercase">
                        {selectedTransaction.payment_method}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-gray-500">Status</span>
                      <span className="font-semibold uppercase">
                        {selectedTransaction.transaction_status}
                      </span>
                    </div>
                  </div>

                  {/* Daftar produk */}
                  <h3 className="font-bold mb-3">Produk Dibeli</h3>

                  <div className="border rounded-xl overflow-hidden">
                    {detailItems.length > 0 ? (
                      detailItems.map((item, index) => {
                        const jumlah = item.quantity ?? 0;
                        const harga = item.price ?? item.product?.price ?? 0;
                        const subtotal = item.subtotal ?? harga * jumlah;

                        return (
                          <div
                            key={item.detail_id || index}
                            className="flex justify-between items-center gap-3 p-3 border-b last:border-none"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold truncate">
                                {item.product?.name || "Produk"}
                              </p>

                              <p className="text-xs text-gray-500">
                                {jumlah} x {formatRupiah(harga)}
                              </p>
                            </div>

                            <p className="font-semibold text-sm shrink-0">
                              {formatRupiah(subtotal)}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-center text-gray-400 p-5">
                        Tidak ada detail produk.
                      </p>
                    )}
                  </div>

                  {/* Ringkasan pembayaran */}
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span>{formatRupiah(selectedTransaction.subtotal)}</span>
                    </div>

                    {Number(selectedTransaction.discount_amount) > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">
                          Voucher ({selectedTransaction.voucher_code})
                        </span>

                        <span className="text-red-500">
                          - {formatRupiah(selectedTransaction.discount_amount)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between font-bold text-lg border-t pt-3">
                      <span>Total</span>
                      <span className="text-blue-600">
                        {formatRupiah(selectedTransaction.total)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Dibayar</span>
                      <span>
                        {formatRupiah(selectedTransaction.paid_amount)}
                      </span>
                    </div>

                    {selectedTransaction.payment_method === "cash" && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Kembalian</span>
                        <span>
                          {formatRupiah(selectedTransaction.change_amount)}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              ) : loadingDetail ? (
                <p className="text-center py-10 text-gray-500">
                  Memuat detail transaksi...
                </p>
              ) : isLoading ? (
                <p className="text-center py-10 text-gray-500">
                  Memuat riwayat transaksi...
                </p>
              ) : transactions.length > 0 ? (
                /* DAFTAR RIWAYAT */
                <div className="space-y-3">
                  {transactions.map((transaction) => (
                    <button
                      key={transaction.transaction_id}
                      onClick={() => openDetail(transaction.transaction_id)}
                      className="w-full text-left border rounded-xl p-4 hover:bg-gray-50 transition flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold truncate">
                          {transaction.invoice_number}
                        </p>

                        <p className="text-sm font-semibold mt-1">
                          {transaction.customer_name || "Pelanggan Umum"}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-md">
                            {transaction.order_type || "-"}
                          </span>

                          <span className="text-xs text-gray-500">
                            {formatDate(transaction.created_at)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-1 uppercase">
                          {transaction.payment_method} •{" "}
                          {transaction.transaction_status}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-bold text-blue-600">
                          {formatRupiah(transaction.total)}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          Lihat Detail →
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-400">Belum ada transaksi hari ini.</p>
                </div>
              )}
            </div>

            {/* FOOTER */}
            <div className="p-4 border-t flex justify-end">
              <button
                onClick={
                  selectedTransaction
                    ? () => setSelectedTransaction(null)
                    : closeHistory
                }
                className="px-5 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 font-semibold text-sm"
              >
                {selectedTransaction ? "Kembali" : "Tutup"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
