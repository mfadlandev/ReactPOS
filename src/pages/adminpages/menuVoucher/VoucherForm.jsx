import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

export default function VoucherForm() {
  const navigate = useNavigate();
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
      <div>
        <button
          type="button"
          onClick={() => navigate("/admin/voucher")}
          className="mb-3 text-sm text-blue-600 hover:underline"
        >
          ← Kembali ke daftar voucher
        </button>

        <h1 className="text-2xl font-bold text-gray-800">Tambah Voucher</h1>
        <p className="mt-1 text-sm text-gray-500">
          Buat kode voucher dan atur ketentuan diskonnya.
        </p>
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
