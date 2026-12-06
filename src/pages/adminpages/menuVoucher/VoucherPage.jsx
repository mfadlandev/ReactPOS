import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useVouchers } from "../../../context/VoucherContext";
import toast from "react-hot-toast";

export default function VoucherPage() {
  const navigate = useNavigate();

  const {
    vouchers,
    pagination,
    setVoucherParams,
    isLoading,
    isError,
    isFetching,
    deleteVoucher,
  } = useVouchers();

  const [keyword, setKeyword] = useState("");

  // PENCARIAN VOUCHER
  const filteredVouchers = useMemo(() => {
    const search = keyword.toLowerCase();

    return vouchers.filter(
      (voucher) =>
        voucher.code?.toLowerCase().includes(search) ||
        voucher.name?.toLowerCase().includes(search),
    );
  }, [vouchers, keyword]);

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

  // RESET PENCARIAN
  const handleReset = () => {
    setKeyword("");
  };

  // HAPUS VOUCHER
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus voucher ini?",
    );

    if (!confirmed) return;

    try {
      await deleteVoucher(id);
      toast.success("Voucher berhasil dihapus");
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menghapus voucher");
    }
  };

  // STATISTIK
  const activeCount = vouchers.filter((voucher) => voucher.is_active).length;

  const inactiveCount = vouchers.filter((voucher) => !voucher.is_active).length;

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

        <button
          onClick={() => navigate("/admin/add-voucher")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <span className="text-lg">+</span>
          Tambah Voucher
        </button>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* Total Voucher */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Voucher</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination?.total ?? vouchers.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Voucher terdaftar</p>
        </div>

        {/* Voucher Aktif */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Voucher Aktif</p>

          <h2 className="mt-4 text-2xl font-extrabold text-green-600">
            {activeCount}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Voucher aktif pada halaman ini
          </p>
        </div>

        {/* Voucher Tidak Aktif */}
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
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">Cari dan Filter Voucher</h2>

          <p className="mt-1 text-sm text-gray-400">
            Temukan voucher berdasarkan kode atau nama voucher.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row">
          {/* SEARCH */}
          <div className="flex-1">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari kode atau nama voucher..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* RESET */}
          <button
            onClick={handleReset}
            className="rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
          >
            Reset
          </button>
        </div>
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
                <th className="px-5 py-4 font-semibold">Voucher</th>
                <th className="px-5 py-4 font-semibold">Diskon</th>
                <th className="px-5 py-4 font-semibold">Minimal Belanja</th>
                <th className="px-5 py-4 font-semibold">Kuota</th>
                <th className="px-5 py-4 font-semibold">Masa Berlaku</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredVouchers.map((voucher, index) => {
                const isExpired =
                  voucher.ends_at && new Date(voucher.ends_at) < new Date();

                return (
                  <tr
                    key={voucher.voucher_id}
                    className="transition hover:bg-gray-50"
                  >
                    {/* NOMOR */}
                    <td className="px-5 py-4 text-gray-400">
                      {(pagination?.from ?? 1) + index}
                    </td>

                    {/* VOUCHER */}
                    <td className="px-5 py-4">
                      <div className="min-w-40">
                        <p className="font-semibold text-gray-800">
                          {voucher.code}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {voucher.name || "-"}
                        </p>

                        <p className="mt-1 text-xs text-blue-500">
                          {voucher.outlet?.name || "Semua Outlet"}
                        </p>
                      </div>
                    </td>

                    {/* DISKON */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-semibold text-gray-800">
                        {voucher.discount_type === "percentage"
                          ? `${Number(voucher.discount_value)}%`
                          : `Rp ${formatRupiah(voucher.discount_value)}`}
                      </span>
                    </td>

                    {/* MINIMAL BELANJA */}
                    <td className="whitespace-nowrap px-5 py-4">
                      Rp {formatRupiah(voucher.min_purchase)}
                    </td>

                    {/* KUOTA */}
                    <td className="whitespace-nowrap px-5 py-4">
                      {voucher.quota == null
                        ? "Tidak terbatas"
                        : `${voucher.used_count}/${voucher.quota}`}
                    </td>

                    {/* MASA BERLAKU */}
                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      <p>{formatDate(voucher.starts_at)}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        s/d {formatDate(voucher.ends_at)}
                      </p>
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      {isExpired ? (
                        <span className="inline-flex rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                          Kedaluwarsa
                        </span>
                      ) : voucher.is_active ? (
                        <span className="inline-flex rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
                          Nonaktif
                        </span>
                      )}
                    </td>

                    {/* AKSI */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() =>
                            navigate(
                              `/admin/edit-voucher/${voucher.voucher_id}`,
                            )
                          }
                          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(voucher.voucher_id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* DATA KOSONG */}
              {filteredVouchers.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-16">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-700">
                        Voucher tidak ditemukan
                      </h3>

                      <p className="mt-1 text-sm text-gray-400">
                        Coba gunakan kata kunci lain.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 p-5 sm:flex-row">
          <p className="text-sm text-gray-400">
            Menampilkan{" "}
            <span className="font-semibold text-gray-700">
              {pagination?.from ?? 0}
            </span>{" "}
            sampai{" "}
            <span className="font-semibold text-gray-700">
              {pagination?.to ?? 0}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-gray-700">
              {pagination?.total ?? 0}
            </span>{" "}
            voucher
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={pagination?.current_page <= 1 || isFetching}
              onClick={() =>
                setVoucherParams((prev) => ({
                  ...prev,
                  page: prev.page - 1,
                }))
              }
              className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            <span className="text-sm font-semibold text-gray-700">
              {pagination?.current_page ?? 1} / {pagination?.last_page ?? 1}
            </span>

            <button
              disabled={
                pagination?.current_page >= pagination?.last_page || isFetching
              }
              onClick={() =>
                setVoucherParams((prev) => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
