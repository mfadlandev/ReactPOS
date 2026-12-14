import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import { useTransactions } from "../../../context/TransactionContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import ColorOutlet from "../../../components/ColorOutlet";
import SearchFilter from "../../../components/SearchFilter";
import DataTable from "../../../components/table/DataTable";
import TablePagination from "../../../components/table/TablePagination";

export default function TransaksiPage() {
  const navigate = useNavigate();

  // PRODUCT CONTEXT
  const { getCurrentUser, getOutlets } = useProducts();

  // TRANSACTION CONTEXT
  const {
    transactions,
    pagination,
    totalRevenue,
    todayTransactions,
    isLoading,
    isError,
    isFetching,
    transactionParams,
    setTransactionParams,
    deleteTransaction,
  } = useTransactions();

  // USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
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
    setTransactionParams((prev) => ({
      ...prev,
      page: 1,
      keyword: "",
      outlet_id: "",
      start_date: "",
      end_date: "",
    }));
  };

  // DELETE TRANSACTION
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus transaksi ini?",
    );

    if (!confirmed) return;

    try {
      await deleteTransaction.mutateAsync(id);

      toast.success("Transaksi berhasil dihapus");
    } catch (error) {
      console.error("DELETE TRANSACTION ERROR:", error.response?.data);

      toast.error(error.response?.data?.message ?? "Gagal menghapus transaksi");
    }
  };

  // PAGINATION
  const handlePageChange = (page) => {
    setTransactionParams((prev) => ({
      ...prev,
      page,
    }));
  };

  // KONFIGURASI KOLOM DATATABLE
  const columns = [
    {
      key: "number",
      label: "#",
      cellClassName: "text-gray-400",
      render: (_, index) =>
        ((transactionParams.page ?? 1) - 1) * (transactionParams.limit ?? 8) +
        index +
        1,
    },
    {
      key: "invoice_number",
      label: "Kode Transaksi",
      render: (trx) => (
        <p className="whitespace-nowrap font-semibold text-gray-800">
          {trx.invoice_number ?? "-"}
        </p>
      ),
    },
    {
      key: "created_at",
      label: "Tanggal",
      cellClassName: "whitespace-nowrap text-gray-600",
      render: (trx) =>
        trx.created_at ? new Date(trx.created_at).toLocaleString("id-ID") : "-",
    },
    {
      key: "user",
      label: "Kasir",
      render: (trx) => (
        <p className="font-medium text-gray-700">{trx.user?.name ?? "-"}</p>
      ),
    },
    ...(isAdminPusat
      ? [
          {
            key: "outlet",
            label: "Outlet",
            render: (trx) => (
              <ColorOutlet
                name={trx.outlet?.name ?? trx.outlet_name}
                outletId={trx.outlet_id ?? trx.outlet?.id}
              />
            ),
          },
        ]
      : []),
    {
      key: "total",
      label: "Total",
      cellClassName: "whitespace-nowrap font-semibold text-gray-800",
      render: (trx) => formatRupiah(trx.total),
    },
    {
      key: "payment_method",
      label: "Pembayaran",
      render: (trx) => {
        const isQris = trx.payment_method?.toLowerCase() === "qris";

        return (
          <span
            className={`inline-flex whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold ${
              isQris
                ? "bg-purple-50 text-purple-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            {isQris ? "QRIS" : "Cash"}
          </span>
        );
      },
    },
  ];

  // LOADING
  if (loadingUser || isLoading || (isAdminPusat && loadingOutlets)) {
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
          type="button"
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
      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* TOTAL TRANSAKSI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Transaksi</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination?.total ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Berdasarkan seluruh transaksi sesuai filter
          </p>
        </div>

        {/* TOTAL PENDAPATAN */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Pendapatan</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {formatRupiah(totalRevenue)}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Total transaksi berhasil dibayar sesuai filter
          </p>
        </div>

        {/* TRANSAKSI HARI INI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Transaksi Hari Ini
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {todayTransactions}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Jumlah transaksi hari ini sesuai filter
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="space-y-3">
        <div>
          <h2 className="font-bold text-gray-800">Cari dan Filter Transaksi</h2>

          <p className="mt-1 text-sm text-gray-400">
            Cari berdasarkan kode transaksi, kasir, outlet, atau tanggal.
          </p>
        </div>

        <SearchFilter
          keyword={transactionParams.keyword}
          onKeywordChange={(value) => handleFilterChange("keyword", value)}
          placeholder="Cari kode transaksi / kasir..."
          filters={
            isAdminPusat
              ? [
                  {
                    key: "outlet",
                    value: transactionParams.outlet_id,
                    onChange: (value) => handleFilterChange("outlet_id", value),
                    placeholder: errorOutlets
                      ? "Gagal memuat outlet"
                      : "Semua Outlet",
                    options: outlets.map((outlet) => ({
                      value: outlet.id,
                      label: outlet.name,
                    })),
                  },
                ]
              : []
          }
          onReset={handleReset}
        >
          {/* TANGGAL MULAI */}
          <input
            type="date"
            value={transactionParams.start_date}
            onChange={(e) => handleFilterChange("start_date", e.target.value)}
            max={transactionParams.end_date || undefined}
            className="min-w-0 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          {/* TANGGAL AKHIR */}
          <input
            type="date"
            value={transactionParams.end_date}
            min={transactionParams.start_date || undefined}
            onChange={(e) => handleFilterChange("end_date", e.target.value)}
            className="min-w-0 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </SearchFilter>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Riwayat Transaksi</h2>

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

        {/* DATA TABLE */}
        <DataTable
          columns={columns}
          data={transactions}
          rowKey="transaction_id"
          isFetching={isFetching}
          actions={{
            render: (trx) => (
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/admin/detail-transaction/${trx.transaction_id}`)
                  }
                  className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                >
                  Detail
                </button>

                {isAdminPusat && (
                  <button
                    type="button"
                    disabled={deleteTransaction.isPending}
                    onClick={() => handleDelete(trx.transaction_id)}
                    className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Hapus
                  </button>
                )}
              </div>
            ),
          }}
          emptyTitle="Transaksi tidak ditemukan"
          emptyDescription="Belum ada transaksi atau filter tidak menemukan hasil."
        />

        {/* PAGINATION */}
        <TablePagination
          pagination={pagination}
          isFetching={isFetching}
          label="transaksi"
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
