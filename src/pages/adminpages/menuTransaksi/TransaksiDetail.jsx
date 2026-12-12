import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useTransactions } from "../../../context/TransactionContext";
import BackButton from "../../../components/BackButton";

export default function TransaksiDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { getTransactionById } = useTransactions();

  // Ambil detail transaksi berdasarkan ID
  const {
    data: transaction,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["transaction-detail", id],
    queryFn: () => getTransactionById(id),
    enabled: !!id,
  });

  // Format rupiah
  const formatRupiah = (value) => {
    return `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;
  };

  // Format tanggal
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  // Loading
  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-56 rounded-lg bg-gray-200" />
        <div className="h-40 rounded-2xl bg-gray-100" />
        <div className="h-64 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // Error
  if (isError || !transaction) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <h2 className="font-bold text-red-600">
          Gagal memuat detail transaksi
        </h2>

        <p className="mt-2 text-sm text-red-400">
          {error?.response?.data?.message ?? "Data transaksi tidak ditemukan."}
        </p>

        <BackButton to="/admin/transaksi" />
      </div>
    );
  }

  // Detail produk
  const details = transaction.details ?? [];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Detail Transaksi
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Informasi lengkap transaksi penjualan.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/transaksi")}
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          Kembali
        </button>
      </div>

      {/* INFORMASI TRANSAKSI */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-400">Kode Invoice</p>

            <h2 className="mt-1 text-xl font-extrabold text-gray-800">
              {transaction.invoice_number ?? "-"}
            </h2>
          </div>

          <span className="w-fit rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-600">
            Transaksi Berhasil
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-gray-400">
              Tanggal Transaksi
            </p>
            <p className="mt-2 font-semibold text-gray-700">
              {formatDate(transaction.created_at)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">Nama Kasir</p>
            <p className="mt-2 font-semibold text-gray-700">
              {transaction.user?.name ?? "-"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">Nama Pembeli</p>
            <p className="mt-2 font-semibold text-gray-700">
              {transaction.customer_name ?? "-"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">Outlet</p>
            <p className="mt-2 font-semibold text-gray-700">
              {transaction.outlet?.name ?? "-"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">Tipe Order</p>
            <p className="mt-2 font-semibold text-gray-700">
              {transaction.order_type ?? "-"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400">
              Metode Pembayaran
            </p>
            <p className="mt-2 font-semibold text-gray-700">
              {transaction.payment_method ?? "-"}
            </p>
          </div>
        </div>
      </div>

      {/* DAFTAR PRODUK */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-800">Produk yang Dibeli</h2>

          <p className="mt-1 text-sm text-gray-400">
            Daftar produk dalam transaksi ini.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">#</th>
                <th className="px-5 py-4 font-semibold">Produk</th>
                <th className="px-5 py-4 font-semibold">Harga</th>
                <th className="px-5 py-4 font-semibold">Jumlah</th>
                <th className="px-5 py-4 font-semibold">Subtotal</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {details.map((detail, index) => (
                <tr key={detail.detail_id}>
                  <td className="px-5 py-4 text-gray-400">{index + 1}</td>

                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">
                      {detail.product?.name ?? "Produk tidak ditemukan"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {formatRupiah(detail.price)}
                  </td>

                  <td className="px-5 py-4 text-gray-600">{detail.quantity}</td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">
                    {formatRupiah(detail.subtotal)}
                  </td>
                </tr>
              ))}

              {details.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-gray-400"
                  >
                    Belum ada detail produk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RINGKASAN PEMBAYARAN */}
      <div className="flex justify-end">
        <div className="w-full rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:max-w-md">
          <h2 className="mb-5 font-bold text-gray-800">Ringkasan Pembayaran</h2>

          <div className="space-y-4">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-800">
                {formatRupiah(transaction.subtotal)}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Diskon Voucher</span>
              <span className="font-semibold text-green-600">
                - {formatRupiah(transaction.discount_amount)}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Uang Dibayar</span>
              <span className="font-semibold text-gray-800">
                {formatRupiah(transaction.paid_amount)}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Kembalian</span>
              <span className="font-semibold text-green-600">
                {formatRupiah(transaction.change_amount)}
              </span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-4">
              <div className="flex justify-between gap-4">
                <span className="font-bold text-gray-800">
                  Total Pembayaran
                </span>

                <span className="text-xl font-extrabold text-blue-600">
                  {formatRupiah(transaction.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
