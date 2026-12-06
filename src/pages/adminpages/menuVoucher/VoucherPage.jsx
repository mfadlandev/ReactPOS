import { useMemo, useState } from "react";
import { useVouchers } from "../../../context/VoucherContext";
import toast from "react-hot-toast";

const initialForm = {
  code: "",
  name: "",
  discount_type: "percentage",
  discount_value: "",
  max_discount: "",
  min_purchase: 0,
  quota: "",
  starts_at: "",
  ends_at: "",
  is_active: true,
};

export default function VoucherPage() {
  const {
    vouchers,
    pagination,
    voucherParams,
    setVoucherParams,
    isLoading,
    isError,
    isFetching,
    createVoucher,
    updateVoucher,
    deleteVoucher,
    isCreating,
    isUpdating,
  } = useVouchers();

  const [keyword, setKeyword] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Pencarian pada data halaman yang sedang ditampilkan
  const filteredVouchers = useMemo(() => {
    const search = keyword.toLowerCase();

    return vouchers.filter(
      (voucher) =>
        voucher.code?.toLowerCase().includes(search) ||
        voucher.name?.toLowerCase().includes(search),
    );
  }, [vouchers, keyword]);

  // Format rupiah
  const formatRupiah = (value) => {
    return Number(value || 0).toLocaleString("id-ID");
  };

  // Format tanggal
  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Buka form tambah
  const handleAdd = () => {
    setEditingVoucher(null);
    setForm(initialForm);
    setShowForm(true);
  };

  // Buka form edit
  const handleEdit = (voucher) => {
    setEditingVoucher(voucher);

    setForm({
      code: voucher.code ?? "",
      name: voucher.name ?? "",
      discount_type: voucher.discount_type,
      discount_value: voucher.discount_value,
      max_discount: voucher.max_discount ?? "",
      min_purchase: voucher.min_purchase ?? 0,
      quota: voucher.quota ?? "",
      starts_at: voucher.starts_at ? voucher.starts_at.slice(0, 16) : "",
      ends_at: voucher.ends_at ? voucher.ends_at.slice(0, 16) : "",
      is_active: voucher.is_active,
    });

    setShowForm(true);
  };

  // Handle perubahan input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Simpan voucher
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      name: form.name.trim() || null,
      discount_value: Number(form.discount_value),
      max_discount: form.max_discount === "" ? null : Number(form.max_discount),
      min_purchase: Number(form.min_purchase || 0),
      quota: form.quota === "" ? null : Number(form.quota),
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
    };

    try {
      if (editingVoucher) {
        await updateVoucher({
          id: editingVoucher.voucher_id,
          data: payload,
        });

        toast.success("Voucher berhasil diperbarui");
      } else {
        await createVoucher(payload);
        toast.success("Voucher berhasil dibuat");
      }

      setShowForm(false);
      setEditingVoucher(null);
      setForm(initialForm);
    } catch (error) {
      const message =
        error.response?.data?.message || "Gagal menyimpan voucher";

      toast.error(message);
    }
  };

  // Hapus voucher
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

  // Statistik berdasarkan data yang sedang ditampilkan
  const activeCount = vouchers.filter((voucher) => voucher.is_active).length;

  const inactiveCount = vouchers.length - activeCount;

  const expiredCount = vouchers.filter(
    (voucher) => voucher.ends_at && new Date(voucher.ends_at) < new Date(),
  ).length;

  if (isLoading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Memuat data voucher...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 text-center text-red-500">
        Gagal mengambil data voucher.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Manajemen Voucher
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola kode voucher dan diskon transaksi.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
        >
          + Tambah Voucher
        </button>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Voucher</p>
          <p className="text-2xl font-bold text-gray-800 mt-2">
            {pagination.total ?? vouchers.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Aktif di Halaman Ini</p>
          <p className="text-2xl font-bold text-green-600 mt-2">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Tidak Aktif</p>
          <p className="text-2xl font-bold text-gray-600 mt-2">
            {inactiveCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Kedaluwarsa di Halaman Ini</p>
          <p className="text-2xl font-bold text-red-600 mt-2">{expiredCount}</p>
        </div>
      </div>

      {/* Tabel Voucher */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-5 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Voucher</h2>
            <p className="text-xs text-gray-500 mt-1">
              Daftar voucher yang tersedia.
            </p>
          </div>

          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari kode atau nama voucher..."
            className="w-full sm:w-72 rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Voucher</th>
                <th className="px-5 py-4">Diskon</th>
                <th className="px-5 py-4">Minimal Belanja</th>
                <th className="px-5 py-4">Kuota</th>
                <th className="px-5 py-4">Masa Berlaku</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredVouchers.length > 0 ? (
                filteredVouchers.map((voucher) => {
                  const isExpired =
                    voucher.ends_at && new Date(voucher.ends_at) < new Date();

                  return (
                    <tr key={voucher.voucher_id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-bold text-gray-800">
                          {voucher.code}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {voucher.name || "-"}
                        </p>
                        <p className="text-xs text-blue-500 mt-1">
                          {voucher.outlet?.name || "Semua Outlet"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-800">
                        {voucher.discount_type === "percentage"
                          ? `${Number(voucher.discount_value)}%`
                          : `Rp ${formatRupiah(voucher.discount_value)}`}
                      </td>

                      <td className="px-5 py-4">
                        Rp {formatRupiah(voucher.min_purchase)}
                      </td>

                      <td className="px-5 py-4">
                        {voucher.quota == null
                          ? "Tidak terbatas"
                          : `${voucher.used_count}/${voucher.quota}`}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        <p>{formatDate(voucher.starts_at)}</p>
                        <p className="text-xs text-gray-400">
                          s/d {formatDate(voucher.ends_at)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {isExpired ? (
                          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                            Kedaluwarsa
                          </span>
                        ) : voucher.is_active ? (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                            Aktif
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
                            Nonaktif
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(voucher)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(voucher.voucher_id)}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-gray-400"
                  >
                    {keyword
                      ? "Voucher tidak ditemukan."
                      : "Belum ada voucher."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
          <p className="text-xs text-gray-500">
            Menampilkan {pagination.from ?? 0} - {pagination.to ?? 0} dari{" "}
            {pagination.total ?? 0} voucher
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={!pagination.prev_page_url || isFetching}
              onClick={() =>
                setVoucherParams((prev) => ({
                  ...prev,
                  page: prev.page - 1,
                }))
              }
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Sebelumnya
            </button>

            <span className="text-sm text-gray-600">
              {pagination.current_page ?? 1} / {pagination.last_page ?? 1}
            </span>

            <button
              disabled={!pagination.next_page_url || isFetching}
              onClick={() =>
                setVoucherParams((prev) => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {editingVoucher ? "Edit Voucher" : "Tambah Voucher"}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Isi informasi voucher di bawah ini.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {/* Kode dan nama */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Kode Voucher
                  </label>
                  <input
                    type="text"
                    name="code"
                    required
                    value={form.code}
                    onChange={handleChange}
                    placeholder="Contoh: MERDEKA11"
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm uppercase outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Nama Voucher
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Diskon Merdeka"
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Jenis dan nilai diskon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Jenis Diskon
                  </label>
                  <select
                    name="discount_type"
                    value={form.discount_type}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="percentage">Persentase (%)</option>
                    <option value="fixed">Nominal (Rp)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Nilai Diskon
                  </label>
                  <input
                    type="number"
                    name="discount_value"
                    min="0.01"
                    max={form.discount_type === "percentage" ? 100 : undefined}
                    step="0.01"
                    required
                    value={form.discount_value}
                    onChange={handleChange}
                    placeholder={
                      form.discount_type === "percentage"
                        ? "Contoh: 5"
                        : "Contoh: 10000"
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Batas diskon dan minimal pembelian */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {form.discount_type === "percentage" && (
                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Maksimal Potongan (Rp)
                    </label>
                    <input
                      type="number"
                      name="max_discount"
                      min="0"
                      value={form.max_discount}
                      onChange={handleChange}
                      placeholder="Kosongkan jika tanpa batas"
                      className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Minimal Pembelian (Rp)
                  </label>
                  <input
                    type="number"
                    name="min_purchase"
                    min="0"
                    value={form.min_purchase}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Kuota */}
              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Kuota Penggunaan
                </label>
                <input
                  type="number"
                  name="quota"
                  min="1"
                  value={form.quota}
                  onChange={handleChange}
                  placeholder="Kosongkan jika tidak terbatas"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Masa berlaku */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Mulai Berlaku
                  </label>
                  <input
                    type="datetime-local"
                    name="starts_at"
                    value={form.starts_at}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Berakhir
                  </label>
                  <input
                    type="datetime-local"
                    name="ends_at"
                    value={form.ends_at}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Status */}
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 rounded"
                />
                Voucher aktif
              </label>

              {/* Tombol */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreating || isUpdating
                    ? "Menyimpan..."
                    : editingVoucher
                      ? "Simpan Perubahan"
                      : "Buat Voucher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
