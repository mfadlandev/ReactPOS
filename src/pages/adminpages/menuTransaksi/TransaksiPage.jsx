
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import { useTransactions } from "../../../context/TransactionContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function TransaksiPage() {
  const navigate = useNavigate();

  // PRODUCT CONTEXT: USER DAN OUTLET
  const {
    getCurrentUser,
    getOutlets,
  } = useProducts();

  // TRANSACTION CONTEXT
  const {
    transactions,
    pagination,
    isLoading,
    isError,
    isFetching,
    transactionParams,
    setTransactionParams,
    deleteTransaction,
  } = useTransactions();

  // USER LOGIN
  const {
    data: userResponse,
    isLoading: loadingUser,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // OUTLETS
  const {
    data: outletsResponse,
    isLoading: loadingOutlets,
    isError: errorOutlets,
  } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  // FORMAT RUPIAH
  const formatRupiah = (value) =>
    `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;

  // UPDATE FILTER
  const handleFilterChange = (name, value) => {
    setTransactionParams((prev) => ({
      ...prev,
      [name]: value,
      page: 1,
    }));
  };

  // RESET FILTER
  const handleReset = () => {
    setTransactionParams({
      page: 1,
      limit: 8,
      keyword: "",
      outlet_id: "",
      start_date: "",
      end_date: "",
    });
  };

  // DELETE TRANSACTION
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus transaksi ini?"
    );

    if (!confirmed) return;

    try {
      await deleteTransaction.mutateAsync(id);

      toast.success("Transaksi berhasil dihapus");
    } catch (error) {
      console.error(
        "DELETE TRANSACTION ERROR:",
        error.response?.data
      );

      toast.error(
        error.response?.data?.message ??
          "Gagal menghapus transaksi"
      );
    }
  };

  // PAGINATION
  const handlePageChange = (page) => {
    setTransactionParams((prev) => ({
      ...prev,
      page,
    }));
  };

  // DATA STATISTIK
  const today = new Date().toLocaleDateString("en-CA");

  const todayTransactions = transactions.filter((trx) => {
    return trx.created_at?.slice(0, 10) === today;
  });

  const totalRevenue = transactions.reduce(
    (total, trx) => total + Number(trx.total ?? 0),
    0
  );

  // LOADING
  if (
    loadingUser ||
    isLoading ||
    (isAdminPusat && loadingOutlets)
  ) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-gray-200" />
        <div className="h-24 rounded-2xl bg-gray-100" />
        <div className="h-16 rounded-2xl bg-gray-100" />
        <div className="h-72 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">
          Gagal memuat data transaksi
        </p>

        <p className="mt-1 text-sm text-red-400">
          Silakan coba refresh halaman.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-800">
          Manajemen Transaksi
        </h1>

        <p className="mt-1 text-sm text-gray-400">
          Pantau riwayat transaksi penjualan di outlet.
        </p>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* TOTAL TRANSAKSI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Transaksi
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination?.total ?? transactions.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Berdasarkan filter aktif
          </p>
        </div>

        {/* TOTAL PENDAPATAN */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Pendapatan Halaman Ini
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {formatRupiah(totalRevenue)}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Total transaksi pada halaman saat ini
          </p>
        </div>

        {/* TRANSAKSI HARI INI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Transaksi Hari Ini
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {todayTransactions.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Pada halaman saat ini
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

        <div className="mb-4">
          <h2 className="font-bold text-gray-800">
            Cari dan Filter Transaksi
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Cari berdasarkan kode transaksi, kasir, outlet, atau tanggal.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-4">

          {/* SEARCH */}
          <input
            type="text"
            value={transactionParams.keyword}
            onChange={(e) =>
              handleFilterChange("keyword", e.target.value)
            }
            placeholder="Cari kode transaksi / kasir..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />

          {/* FILTER OUTLET */}
          {isAdminPusat && (
            <select
              value={transactionParams.outlet_id}
              onChange={(e) =>
                handleFilterChange("outlet_id", e.target.value)
              }
              disabled={errorOutlets}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
            >
              <option value="">
                {errorOutlets
                  ? "Gagal memuat outlet"
                  : "Semua Outlet"}
              </option>

              {outlets.map((outlet) => (
                <option key={outlet.id} value={outlet.id}>
                  {outlet.name}
                </option>
              ))}
            </select>
          )}

          {/* TANGGAL MULAI */}
          <input
            type="date"
            value={transactionParams.start_date}
            onChange={(e) =>
              handleFilterChange("start_date", e.target.value)
            }
            max={transactionParams.end_date || undefined}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />

          {/* TANGGAL AKHIR */}
          <input
            type="date"
            value={transactionParams.end_date}
            min={transactionParams.start_date || undefined}
            onChange={(e) =>
              handleFilterChange("end_date", e.target.value)
            }
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="mt-3 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
        >
          Reset Filter
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="font-bold text-gray-800">
              Riwayat Transaksi
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Daftar transaksi penjualan yang tercatat.
            </p>
          </div>

          {isFetching && (
            <span className="text-xs font-medium text-blue-600">
              Memuat data...
            </span>
          )}
        </div>

        {/* TABLE CONTENT */}
        <div
          className={`overflow-x-auto transition ${
            isFetching ? "opacity-60" : ""
          }`}
        >
          <table className="w-full text-left text-sm">

            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">#</th>
                <th className="px-5 py-4 font-semibold">
                  Kode Transaksi
                </th>
                <th className="px-5 py-4 font-semibold">
                  Tanggal
                </th>
                <th className="px-5 py-4 font-semibold">
                  Kasir
                </th>

                {isAdminPusat && (
                  <th className="px-5 py-4 font-semibold">
                    Outlet
                  </th>
                )}

                <th className="px-5 py-4 font-semibold">
                  Total
                </th>
                <th className="px-5 py-4 font-semibold">
                  Pembayaran
                </th>
                <th className="px-5 py-4 text-center font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {transactions.map((trx, index) => {
                const transactionId = trx.transaction_id;

                return (
                  <tr
                    key={transactionId}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-gray-400">
                      {(transactionParams.page - 1) *
                        transactionParams.limit +
                        index +
                        1}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {trx.invoice_number ?? "-"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {trx.created_at
                        ? new Date(trx.created_at).toLocaleString("id-ID")
                        : "-"}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-700">
                      {trx.user?.name ?? "-"}
                    </td>

                    {isAdminPusat && (
                      <td className="px-5 py-4">
                        <span className="inline-flex whitespace-nowrap rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                          {trx.outlet?.name ?? "-"}
                        </span>
                      </td>
                    )}

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">
                      {formatRupiah(trx.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                        {trx.payment_method ?? "-"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/admin/detail-transaction/${transactionId}`
                            )
                          }
                          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                        >
                          Detail
                        </button>

                        {isAdminPusat && (
                          <button
                            type="button"
                            disabled={deleteTransaction.isPending}
                            onClick={() => handleDelete(transactionId)}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Hapus
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>
                );
              })}

              {transactions.length === 0 && (
                <tr>
                  <td
                    colSpan={isAdminPusat ? 8 : 7}
                    className="px-5 py-16 text-center"
                  >
                    <h3 className="font-semibold text-gray-700">
                      Transaksi tidak ditemukan
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      Belum ada transaksi atau filter tidak menemukan hasil.
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        {/* FOOTER PAGINATION */}
        <div className="flex flex-col gap-4 border-t border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-sm text-gray-400">
            Menampilkan{" "}
            <span className="font-semibold text-gray-700">
              {pagination?.from ?? 0}
            </span>
            {" sampai "}
            <span className="font-semibold text-gray-700">
              {pagination?.to ?? 0}
            </span>
            {" dari "}
            <span className="font-semibold text-gray-700">
              {pagination?.total ?? 0}
            </span>
            {" transaksi"}
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={!pagination?.prev_page_url || isFetching}
              onClick={() =>
                handlePageChange(transactionParams.page - 1)
              }
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            <span className="text-sm font-semibold text-gray-700">
              {pagination?.current_page ?? 1}
              {" / "}
              {pagination?.last_page ?? 1}
            </span>

            <button
              type="button"
              disabled={!pagination?.next_page_url || isFetching}
              onClick={() =>
                handlePageChange(transactionParams.page + 1)
              }
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Selanjutnya
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
