import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import { useCategories } from "../../../context/CategoryContext";
import toast from "react-hot-toast";

export default function CategoryEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { getCurrentUser, getOutlets } = useProducts();
  const { getCategoryById, updateCategory } = useCategories();

  // GET USER
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;

  const roleName = String(
    currentUser?.role?.name ??
      currentUser?.role?.role_name ??
      currentUser?.role ??
      "",
  )
    .toLowerCase()
    .trim();

  const isAdminPusat = roleName === "admin_pusat";

  // GET OUTLETS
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
  const [isLoadingCategory, setIsLoadingCategory] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // GET CATEGORY DETAIL
  useEffect(() => {
    let active = true;

    const fetchCategory = async () => {
      try {
        setIsLoadingCategory(true);

        const category = await getCategoryById(id);

        if (!active) return;

        setFormData({
          category: category.category ?? "",
          outlet_id: String(category.outlet_id ?? ""),
        });
      } catch (error) {
        console.error("GET CATEGORY ERROR:", error.response?.data);
        toast.error("Gagal memuat data kategori.");
      } finally {
        if (active) {
          setIsLoadingCategory(false);
        }
      }
    };

    fetchCategory();

    return () => {
      active = false;
    };
  }, [id, getCategoryById]);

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

    const data = {
      category: formData.category.trim(),
      outlet_id: isAdminPusat ? formData.outlet_id : currentUser?.outlet_id,
    };

    try {
      setIsSaving(true);

      await updateCategory({
        id,
        formData: data,
      });

      toast.success("Kategori berhasil diperbarui!");
      navigate("/Admin/kategori");
    } catch (error) {
      console.error("UPDATE CATEGORY ERROR:", error.response?.data);

      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {});
        toast.error(
          error.response.data.message ?? "Periksa kembali data kategori.",
        );
      } else {
        toast.error(
          error.response?.data?.message ?? "Gagal memperbarui kategori.",
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 ${
      errors[field] ? "border-red-400" : "border-gray-200"
    }`;

  // LOADING
  if (isLoadingCategory || loadingUser || (isAdminPusat && loadingOutlets)) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm text-gray-500">Memuat data kategori...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Edit Kategori
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Perbarui informasi kategori.
          </p>
        </div>

        <Link
          to="/Admin/kategori"
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          ← Kembali ke Kategori
        </Link>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-800">Informasi Kategori</h2>
          <p className="mt-1 text-sm text-gray-400">
            Pastikan informasi kategori sudah benar.
          </p>
        </div>

        <div className="space-y-5 p-5">
          {/* OUTLET */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Outlet
            </label>

            {isAdminPusat ? (
              <select
                name="outlet_id"
                value={formData.outlet_id}
                onChange={handleChange}
                disabled={loadingOutlets || errorOutlets}
                className={inputClass("outlet_id")}
              >
                <option value="">
                  {errorOutlets ? "Gagal memuat outlet" : "-- Pilih Outlet --"}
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
                className={`${inputClass("outlet_id")} cursor-not-allowed bg-gray-100 text-gray-500`}
              />
            )}

            {errors.outlet_id && (
              <p className="mt-1 text-sm text-red-500">{errors.outlet_id[0]}</p>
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
              placeholder="Nama kategori"
              className={inputClass("category")}
            />

            {errors.category && (
              <p className="mt-1 text-sm text-red-500">{errors.category[0]}</p>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 p-5 sm:flex-row sm:justify-end">
          <Link
            to="/Admin/kategori"
            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
