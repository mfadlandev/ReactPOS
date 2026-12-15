import { useNavigate } from "react-router-dom";
import { useVouchers } from "../../../context/VoucherContext";
import { useAuth } from "../../../context/AuthContext";
import toast from "react-hot-toast";

import SearchFilter from "../../../components/SearchFilter";
import AddButton from "../../../components/AddButton";
import DataTable from "../../../components/table/DataTable";
import TablePagination from "../../../components/table/TablePagination";

export default function VoucherPage() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    vouchers,
    pagination,
    voucherParams,
    isLoading,
    isError,
    isFetching,
    deleteVoucher,
    setVoucherParams,
  } = useVouchers();

  // CEK ROLE USER
  const roleName = user?.role?.name ?? user?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // FORMAT RUPIAH
  const formatRupiah = (value) => {
    return Number(value || 0).toLocaleString("id-ID");
  };

  // FORMAT TANGGAL
  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // UPDATE FILTER
  const handleFilterChange = (name, value) => {
    setVoucherParams((prev) => ({
      ...prev,
      [name]: value,
      page: 1,
    }));
  };

  // RESET PENCARIAN
  const handleReset = () => {
    setVoucherParams((prev) => ({
      ...prev,
      keyword: "",
      page: 1,
    }));
  };

  // GANTI HALAMAN
  const handlePageChange = (page) => {
    setVoucherParams((prev) => ({
      ...prev,
      page,
    }));
  };

  // HAPUS VOUCHER
  const handleDelete = async (id) => {
    try {
      await deleteVoucher(id);
      toast.success("Voucher berhasil dihapus");
    } catch (error) {
      const message =
        error.response?.data?.message || "Gagal menghapus voucher";

      toast.error(message);
      throw error;
    }
  };

  // STATISTIK
  const activeCount = (vouchers ?? []).filter(
    (voucher) => voucher.is_active,
  ).length;

  const inactiveCount = (vouchers ?? []).filter(
    (voucher) => !voucher.is_active,
  ).length;

  // KONFIGURASI KOLOM DATATABLE
  const columns = [
    {
      key: "number",
      label: "#",
      cellClassName: "text-gray-400",
      render: (_, index) => (pagination?.from ?? 1) + index,
    },
    {
      key: "voucher",
      label: "Voucher",
      render: (voucher) => (
        <div className="min-w-40">
          <p className="font-semibold text-gray-800">{voucher.code}</p>

          <p className="mt-1 text-xs text-gray-400">{voucher.name || "-"}</p>

          <p className="mt-1 text-xs text-blue-500">
            {voucher.outlet?.name || "Semua Outlet"}
          </p>
        </div>
      ),
    },
    {
      key: "discount",
      label: "Diskon",
      cellClassName: "whitespace-nowrap",
      render: (voucher) => (
        <span className="font-semibold text-gray-800">
          {voucher.discount_type === "percentage"
            ? `${Number(voucher.discount_value)}%`
            : `Rp ${formatRupiah(voucher.discount_value)}`}
        </span>
      ),
    },
    {
      key: "min_purchase",
      label: "Minimal Belanja",
      cellClassName: "whitespace-nowrap",
      render: (voucher) => `Rp ${formatRupiah(voucher.min_purchase)}`,
    },
    {
      key: "quota",
      label: "Kuota",
      cellClassName: "whitespace-nowrap",
      render: (voucher) =>
        voucher.quota == null
          ? "Tidak terbatas"
          : `${voucher.used_count}/${voucher.quota}`,
    },
    {
      key: "period",
      label: "Masa Berlaku",
      cellClassName: "whitespace-nowrap text-gray-600",
      render: (voucher) => (
        <>
          <p>{formatDate(voucher.starts_at)}</p>

          <p className="mt-1 text-xs text-gray-400">
            s/d {formatDate(voucher.ends_at)}
          </p>
        </>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (voucher) => {
        const isExpired =
          voucher.ends_at && new Date(voucher.ends_at) < new Date();

        if (isExpired) {
          return (
            <span className="inline-flex rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
              Kedaluwarsa
            </span>
          );
        }

        if (voucher.is_active) {
          return (
            <span className="inline-flex rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
              Aktif
            </span>
          );
        }

        return (
          <span className="inline-flex rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
            Nonaktif
          </span>
        );
      },
    },
  ];

  // LOADING
  if (isLoading) {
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
        <p className="font-semibold text-red-600">Gagal memuat data voucher</p>

        <p className="mt-1 text-sm text-red-400">
          Silakan coba refresh halaman.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Manajemen Voucher
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Kelola kode voucher dan diskon transaksi.
          </p>
        </div>

        <AddButton onClick={() => navigate("/admin/add-voucher")}>
          Tambah Voucher
        </AddButton>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Voucher</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination?.total ?? vouchers?.length ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Voucher terdaftar</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Voucher Aktif</p>

          <h2 className="mt-4 text-2xl font-extrabold text-green-600">
            {activeCount}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Voucher aktif pada halaman ini
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Voucher Tidak Aktif
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-600">
            {inactiveCount}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Voucher nonaktif pada halaman ini
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="space-y-3">
        <div>
          <h2 className="font-bold text-gray-800">Cari dan Filter Voucher</h2>

          <p className="mt-1 text-sm text-gray-400">
            Temukan voucher berdasarkan kode atau nama voucher.
          </p>
        </div>

        <SearchFilter
          keyword={voucherParams.keyword ?? ""}
          onKeywordChange={(value) => handleFilterChange("keyword", value)}
          placeholder="Cari kode atau nama voucher..."
          onReset={handleReset}
        />
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Voucher</h2>

            <p className="mt-1 text-sm text-gray-400">
              Data voucher yang tersedia.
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
          data={vouchers}
          rowKey="voucher_id"
          isFetching={isFetching}
          actions={{
            onEdit: (voucher) =>
              navigate(`/admin/edit-voucher/${voucher.voucher_id}`),

            onDelete: (voucher) => handleDelete(voucher.voucher_id),

            deleteTitle: "Hapus Voucher?",

            deleteMessage: (voucher) =>
              `Apakah kamu yakin ingin menghapus voucher ${voucher.code}?`,

            isDisabled: (voucher) => !isAdminPusat && voucher.outlet_id == null,
          }}
          emptyTitle="Voucher tidak ditemukan"
          emptyDescription="Coba gunakan kata kunci lain."
        />

        {/* PAGINATION */}
        <TablePagination
          pagination={pagination}
          isFetching={isFetching}
          label="voucher"
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
