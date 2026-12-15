import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import BackButton from "../../../components/BackButton";

export default function ProductForm() {
  const { addProduct, getCategories, getOutlets, getCurrentUser } =
    useProducts();

  const navigate = useNavigate();

  // Ambil data user yang login
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;

  const roleName = String(currentUser?.role?.name ?? currentUser?.role ?? "")
    .toLowerCase()
    .trim();

  const isAdminPusat = roleName === "admin_pusat";

  // Ambil kategori
  const { data: categories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // Ambil outlet hanya untuk admin pusat
  const {
    data: outlets = [],
    isLoading: loadingOutlets,
    isError: errorOutlets,
  } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category_id: "",
    outlet_id: "",
    description: "",
    img: null,
  });

  const [errors, setErrors] = useState({});
  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Outlet admin pusat berasal dari pilihan form.
  // Outlet admin outlet berasal dari akun yang sedang login.
  const selectedOutletId = String(
    isAdminPusat
      ? formData.outlet_id
      : (currentUser?.outlet_id ?? currentUser?.outlet?.id ?? ""),
  );

  // Filter kategori berdasarkan outlet yang digunakan
  const filteredCategories = categories.filter((category) => {
    const categoryOutletId = category.outlet_id ?? category.outlet?.id;

    return (
      selectedOutletId !== "" && String(categoryOutletId) === selectedOutletId
    );
  });

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "img") {
      const file = files?.[0] || null;

      setFormData((prev) => ({
        ...prev,
        img: file,
      }));

      setPreviewImage(file ? URL.createObjectURL(file) : null);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,

      ...(name === "outlet_id" && {
        category_id: "",
      }),
    }));

    if (name === "outlet_id") {
      setErrors((prev) => ({
        ...prev,
        outlet_id: undefined,
        category_id: undefined,
      }));
    }
  };

  // SUBMIT FORM
  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});

    if (loadingUser || !currentUser) {
      toast.error("Data user belum tersedia.");
      return;
    }

    if (!selectedOutletId) {
      toast.error("Outlet akun belum tersedia.");
      return;
    }

    if (isAdminPusat && !formData.outlet_id) {
      setErrors({
        outlet_id: ["Silakan pilih outlet terlebih dahulu."],
      });

      toast.error("Pilih outlet terlebih dahulu.");
      return;
    }

    if (!formData.category_id) {
      setErrors({
        category_id: ["Silakan pilih kategori terlebih dahulu."],
      });

      toast.error("Pilih kategori terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (key === "outlet_id") return;

      if (value !== null && value !== undefined && value !== "") {
        data.append(key, value);
      }
    });

    // Outlet ditentukan berdasarkan role
    data.append("outlet_id", selectedOutletId);

    try {
      await addProduct(data);

      toast.success("Produk berhasil ditambahkan!");

      navigate("/admin/produk");
    } catch (error) {
      console.error("ADD PRODUCT ERROR:", error.response?.data);

      if (error.response?.status === 422) {
        setErrors(error.response.data.errors || {});

        toast.error(
          error.response?.data?.message || "Periksa kembali data produk.",
        );
      } else {
        toast.error(
          error.response?.data?.message || "Gagal menambahkan produk.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Tambah Produk
          </h1>

          <p className="text-sm text-gray-400 mt-1">
            Tambahkan produk baru ke dalam outlet.
          </p>
        </div>

        <BackButton to="/admin/produk" />
      </div>

      {/* FORM CARD */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden"
      >
        {/* CARD HEADER */}
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Informasi Produk</h2>

          <p className="text-sm text-gray-400 mt-1">
            Lengkapi informasi produk yang ingin ditambahkan.
          </p>
        </div>

        {/* FORM CONTENT */}
        <div className="p-6 space-y-5">
          {/* OUTLET */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Outlet
            </label>

            {loadingUser ? (
              <input
                type="text"
                value="Memuat data user..."
                disabled
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm bg-gray-100"
              />
            ) : isAdminPusat ? (
              <select
                name="outlet_id"
                value={formData.outlet_id}
                onChange={handleChange}
                disabled={loadingOutlets || errorOutlets}
                className={`w-full rounded-xl border px-4 py-3 text-sm bg-white outline-none ${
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
                  <option key={outlet.id} value={outlet.id}>
                    {outlet.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={
                  currentUser?.outlet?.name ||
                  `Outlet ID ${selectedOutletId || "-"}`
                }
                disabled
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            )}

            {errors.outlet_id && (
              <p className="text-red-500 text-xs mt-2">{errors.outlet_id[0]}</p>
            )}
          </div>

          {/* NAMA PRODUK */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nama Produk
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Contoh: Espresso"
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                errors.name ? "border-red-400" : "border-gray-200"
              }`}
            />

            {errors.name && (
              <p className="text-red-500 text-xs mt-2">{errors.name[0]}</p>
            )}
          </div>

          {/* KATEGORI */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Kategori
            </label>

            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              disabled={
                loadingCategories ||
                !selectedOutletId ||
                filteredCategories.length === 0
              }
              className={`w-full rounded-xl border px-4 py-3 text-sm bg-white outline-none ${
                errors.category_id ? "border-red-400" : "border-gray-200"
              }`}
            >
              <option value="">
                {loadingCategories
                  ? "Memuat kategori..."
                  : !selectedOutletId
                    ? "Outlet belum tersedia"
                    : filteredCategories.length === 0
                      ? "Belum ada kategori pada outlet ini"
                      : "-- Pilih Kategori --"}
              </option>

              {filteredCategories.map((category) => (
                <option
                  key={category.category_id ?? category.id}
                  value={category.category_id ?? category.id}
                >
                  {category.category ?? category.name}
                </option>
              ))}
            </select>

            {errors.category_id && (
              <p className="text-red-500 text-xs mt-2">
                {errors.category_id[0]}
              </p>
            )}
          </div>

          {/* HARGA DAN STOK */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Harga Produk
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Contoh: 18000"
                min="0"
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                  errors.price ? "border-red-400" : "border-gray-200"
                }`}
              />

              {errors.price && (
                <p className="text-red-500 text-xs mt-2">{errors.price[0]}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Stok Produk
              </label>

              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="Contoh: 30"
                min="0"
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${
                  errors.stock ? "border-red-400" : "border-gray-200"
                }`}
              />

              {errors.stock && (
                <p className="text-red-500 text-xs mt-2">{errors.stock[0]}</p>
              )}
            </div>
          </div>

          {/* DESKRIPSI */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Deskripsi
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tuliskan deskripsi produk..."
              rows={4}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none resize-none"
            />

            {errors.description && (
              <p className="text-red-500 text-xs mt-2">
                {errors.description[0]}
              </p>
            )}
          </div>

          {/* GAMBAR */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Gambar Produk
            </label>

            <div className="border border-dashed border-gray-300 rounded-xl p-5 bg-gray-50">
              {previewImage && (
                <div className="mb-4">
                  <img
                    src={previewImage}
                    alt="Preview produk"
                    className="w-32 h-32 object-cover rounded-xl border border-gray-200"
                  />
                </div>
              )}

              <input
                type="file"
                name="img"
                accept="image/png,image/jpeg,image/jpg"
                onChange={handleChange}
                className="w-full text-sm text-gray-500"
              />

              <p className="text-xs text-gray-400 mt-3">
                Format JPG, JPEG, atau PNG. Maksimal 2 MB.
              </p>
            </div>

            {errors.img && (
              <p className="text-red-500 text-xs mt-2">{errors.img[0]}</p>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50">
          <Link
            to="/admin/produk"
            className="px-5 py-3 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-gray-600 text-sm font-semibold text-center transition"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={isSubmitting || loadingUser}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Produk"}
          </button>
        </div>
      </form>
    </div>
  );
}
