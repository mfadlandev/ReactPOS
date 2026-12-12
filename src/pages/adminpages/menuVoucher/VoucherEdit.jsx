import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useVouchers } from "../../../context/VoucherContext";
import { useProducts } from "../../../context/ProductContext";
import apiClient from "../../../utils/apiClient";
import toast from "react-hot-toast";
import BackButton from "../../../components/BackButton";

export default function VoucherEdit() {
  const { id } = useParams();

  const {
    data: voucher,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["voucher", id],
    queryFn: async () => {
      const response = await apiClient.get(`/vouchers/${id}`);
      return response.data.data ?? response.data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Memuat data voucher...
      </div>
    );
  }

  if (isError || !voucher) {
    return (
      <div className="p-6 text-center text-red-500">
        Gagal mengambil data voucher.
      </div>
    );
  }

  return <VoucherEditForm key={voucher.voucher_id} voucher={voucher} />;
}

function VoucherEditForm({ voucher }) {
  const navigate = useNavigate();

  const { updateVoucher, isUpdating } = useVouchers();
  const { getCurrentUser, getOutlets } = useProducts();

  // DATA USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser =
    userResponse?.data?.data ?? userResponse?.data ?? userResponse;

  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // DATA OUTLET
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

  // FORM
  const [form, setForm] = useState({
    code: voucher.code ?? "",
    name: voucher.name ?? "",
    outlet_id: voucher.outlet_id ?? "",
    discount_type: voucher.discount_type ?? "percentage",
    discount_value: voucher.discount_value ?? "",
    max_discount: voucher.max_discount ?? "",
    min_purchase: voucher.min_purchase ?? 0,
    quota: voucher.quota ?? "",
    starts_at: voucher.starts_at ? voucher.starts_at.slice(0, 16) : "",
    ends_at: voucher.ends_at ? voucher.ends_at.slice(0, 16) : "",
    is_active: Boolean(voucher.is_active),
  });

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      name: form.name.trim() || null,

      outlet_id: isAdminPusat
        ? form.outlet_id === ""
          ? null
          : Number(form.outlet_id)
        : currentUser.outlet.id,

      discount_value: Number(form.discount_value),

      max_discount: form.max_discount === "" ? null : Number(form.max_discount),

      min_purchase: Number(form.min_purchase || 0),

      quota: form.quota === "" ? null : Number(form.quota),

      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
    };

    try {
      await updateVoucher({
        id: voucher.voucher_id,
        data: payload,
      });

      toast.success("Voucher berhasil diperbarui");
      navigate("/admin/voucher");
    } catch (error) {
      console.error("UPDATE VOUCHER ERROR:", error.response?.data);

      toast.error(error.response?.data?.message || "Gagal memperbarui voucher");
    }
  };

  const isFormLoading = loadingUser || (isAdminPusat && loadingOutlets);

  const isSubmitDisabled =
    isUpdating ||
    isFormLoading ||
    !currentUser ||
    (!isAdminPusat && !currentUser?.outlet?.id) ||
    (isAdminPusat && errorOutlets);

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Edit Voucher</h1>

          <p className="mt-1 text-sm text-gray-500">
            Perbarui informasi dan ketentuan voucher.
          </p>
        </div>

        <BackButton to="/admin/voucher" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
      >
        {/* KODE DAN NAMA */}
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
              placeholder="Nama voucher"
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* OUTLET VOUCHER */}
        <div>
          <label className="mb-1 block text-sm font-semibold">
            Berlaku Untuk Outlet
          </label>

          {isAdminPusat ? (
            <select
              name="outlet_id"
              value={form.outlet_id}
              onChange={handleChange}
              disabled={loadingOutlets || errorOutlets}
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
              value={currentUser?.outlet?.name ?? "Outlet tidak ditemukan"}
              className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm text-gray-500"
            />
          )}

          <p className="mt-1 text-xs text-gray-400">
            {isAdminPusat
              ? "Pilih outlet tertentu atau Semua Outlet agar voucher berlaku di seluruh outlet."
              : "Voucher hanya berlaku untuk outlet tempat akun kamu terdaftar."}
          </p>
        </div>

        {/* JENIS DAN NILAI DISKON */}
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
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* MAKSIMAL DISKON DAN MINIMAL PEMBELIAN */}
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

        {/* KUOTA */}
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

        {/* MASA BERLAKU */}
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

        {/* STATUS */}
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

        {/* TOMBOL */}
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
            disabled={isSubmitDisabled}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating
              ? "Menyimpan..."
              : isFormLoading
                ? "Memuat..."
                : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
