import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import { useCategories } from "../../../context/CategoryContext";
import toast from "react-hot-toast";

export default function CategoryForm() {
  const navigate = useNavigate();

  const { getCurrentUser, getOutlets } = useProducts();
  const { addCategory } = useCategories();

  // GET USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // GET OUTLETS KHUSUS ADMIN PUSAT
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

  // FORM DATA
  const [formData, setFormData] = useState({
    category: "",
    outlet_id: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!formData.category.trim()) {
      setErrors({
        category: ["Nama kategori wajib diisi."],
      });
      return;
    }

    if (isAdminPusat && !formData.outlet_id) {
      setErrors({
        outlet_id: ["Silakan pilih outlet terlebih dahulu."],
      });
      toast.error("Pilih outlet terlebih dahulu.");
      return;
    }

    const outletId = currentUser?.outlet_id ?? currentUser?.outlet?.id;

    if (!isAdminPusat && !outletId) {
      toast.error("Outlet akun tidak ditemukan.");
      return;
    }

    const data = {
      category: formData.category.trim(),
      outlet_id: isAdminPusat ? formData.outlet_id : outletId,
    };

    try {
      setIsSubmitting(true);

      await addCategory(data);

      toast.success("Kategori berhasil ditambahkan!");
      navigate("/Admin/kategori");
    } catch (error) {
      console.error("ADD CATEGORY ERROR:", error.response?.data);

      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {});
        toast.error(
          error.response.data.message ?? "Periksa kembali data kategori.",
        );
      } else {
        toast.error(
          error.response?.data?.message ?? "Gagal menambahkan kategori.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Tambah Kategori
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Tambahkan kategori baru ke outlet.
          </p>
        </div>

        <Link
          to="/Admin/kategori"
          className="rounded-xl bg-gray-100 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
        >
          ← Kembali
        </Link>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800">
            Informasi Kategori
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Lengkapi informasi kategori.
          </p>
        </div>

        <div className="space-y-5 p-6">
          {/* OUTLET */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Outlet
            </label>

            {loadingUser ? (
              <input
                value="Memuat data user..."
                disabled
                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm"
              />
            ) : isAdminPusat ? (
              <select
                name="outlet_id"
                value={formData.outlet_id}
                onChange={handleChange}
                disabled={loadingOutlets || errorOutlets}
                className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none ${
                  errors.outlet_id ? "border-red-400" : "border-gray-200"
                }`}
              >
                <option value="">
                  {loadingOutlets
                    ? "Memuat outlet..."
                    : errorOutlets
                      ? "Gagal memuat outlet"
                      : "-- Pilih Outlet --"}
                </option>

                {outlets.map((outlet) => (
                  <option key={outlet.id} value={String(outlet.id)}>
                    {outlet.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={
                  currentUser?.outlet?.name ??
                  `Outlet ID ${currentUser?.outlet_id ?? "-"}`
                }
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            )}

            {errors.outlet_id && (
              <p className="mt-2 text-xs text-red-500">{errors.outlet_id[0]}</p>
            )}
          </div>

          {/* NAMA KATEGORI */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Nama Kategori
            </label>

            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="Contoh: Coffee"
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-blue-500 ${
                errors.category ? "border-red-400" : "border-gray-200"
              }`}
            />

            {errors.category && (
              <p className="mt-2 text-xs text-red-500">{errors.category[0]}</p>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 p-6 sm:flex-row sm:justify-end">
          <Link
            to="/Admin/kategori"
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={isSubmitting || loadingUser}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Kategori"}
          </button>
        </div>
      </form>
    </div>
  );
}
