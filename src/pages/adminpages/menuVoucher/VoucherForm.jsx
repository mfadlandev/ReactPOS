import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useVouchers } from "../../../context/VoucherContext";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import BackButton from "../../../components/BackButton";

const initialForm = {
  outlet_id: "",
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

export default function VoucherForm() {
  const navigate = useNavigate();

  const { getCurrentUser, getOutlets } = useProducts();

  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  const { data: outletsResponse, isLoading: loadingOutlets } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  const { createVoucher, isCreating } = useVouchers();

  const [form, setForm] = useState(initialForm);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      outlet_id: isAdminPusat
        ? form.outlet_id
          ? Number(form.outlet_id)
          : null
        : currentUser.outlet_id,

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
      await createVoucher(payload);
      toast.success("Voucher berhasil dibuat");
      navigate("/admin/voucher");
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal membuat voucher");
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tambah Voucher</h1>

          <p className="mt-1 text-sm text-gray-500">
            Buat kode voucher dan atur ketentuan diskonnya.
          </p>
        </div>

        <BackButton to="/admin/voucher" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
      >
        {/* Kode dan nama */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        {/* PILIH OUTLET */}
        <div>
          <label className="mb-1 block text-sm font-semibold">
            Berlaku Untuk Outlet
          </label>

          {isAdminPusat ? (
            <select
              name="outlet_id"
              value={form.outlet_id}
              onChange={handleChange}
              disabled={loadingUser || loadingOutlets}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
            >
              <option value="">Semua Outlet</option>

              {outlets.map((outlet) => (
                <option key={outlet.id} value={outlet.id}>
                  {outlet.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              disabled
              value={
                currentUser?.outlet?.name ??
                (currentUser?.outlet_id
                  ? `Outlet ID: ${currentUser.outlet_id}`
                  : "Memuat outlet...")
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm text-gray-500"
            />
          )}

          <p className="mt-1 text-xs text-gray-400">
            {isAdminPusat
              ? "Pilih outlet tertentu atau semua outlet."
              : "Voucher otomatis berlaku untuk outlet akun kamu."}
          </p>
        </div>

        {/* Jenis dan nilai diskon */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        {/* Maksimal diskon dan minimal pembelian */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <label className="mb-1 block text-sm font-semibold">Berakhir</label>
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
            onClick={() => navigate("/admin/voucher")}
            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Batal
          </button>

          <button
            type="submit"
            disabled={isCreating}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isCreating ? "Menyimpan..." : "Buat Voucher"}
          </button>
        </div>
      </form>
    </div>
  );
}
