import { useState, useEffect } from "react";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

export default function ProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    getCategories,
    getProductById,
    updateProduct,
    getOutlets,
    getCurrentUser,
  } = useProducts();

  // =========================
  // GET USER LOGIN
  // =========================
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

  // =========================
  // GET OUTLETS
  // =========================
  const {
    data: outlets = [],
    isLoading: loadingOutlets,
    isError: errorOutlets,
  } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  // =========================
  // GET CATEGORIES
  // =========================
  const { data: categories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // =========================
  // FORM DATA
  // =========================
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category_id: "",
    outlet_id: "",
    description: "",
    img: null,
  });

  const [currentImage, setCurrentImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);

  // =========================
  // GET PRODUCT DETAIL
  // =========================
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoadingProduct(true);

        const res = await getProductById(id);

        setFormData({
          name: res.name ?? "",
          price: res.price ?? "",
          stock: res.stock ?? "",
          description: res.description ?? "",
          category_id: String(
            res.category_id ??
              res.category?.id ??
              res.category?.category_id ??
              "",
          ),
          outlet_id: String(res.outlet_id ?? res.outlet?.id ?? ""),
          img: null,
        });

        setCurrentImage(res.img_url ?? null);
      } catch (error) {
        console.error(error);
        toast.error("Gagal memuat data produk.");
      } finally {
        setIsLoadingProduct(false);
      }
    };

    fetchProduct();
  }, [id, getProductById]);

  // =========================
  // HANDLE INPUT
  // =========================
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "img") {
      const file = files?.[0];

      if (file) {
        setFormData((prev) => ({
          ...prev,
          img: file,
        }));

        setCurrentImage(URL.createObjectURL(file));
      }

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Jika outlet berubah, reset kategori
    if (name === "outlet_id") {
      setFormData((prev) => ({
        ...prev,
        outlet_id: value,
        category_id: "",
      }));
    }
  };

  // =========================
  // FILTER KATEGORI BERDASARKAN OUTLET
  // =========================
  const filteredCategories = categories.filter((category) => {
    // Jika API kategori memiliki outlet_id,
    // tampilkan kategori milik outlet yang dipilih.
    if (category.outlet_id !== undefined) {
      return String(category.outlet_id) === String(formData.outlet_id);
    }

    // Jika API tidak mengirim outlet_id,
    // gunakan seluruh kategori yang tersedia.
    return true;
  });

  // =========================
  // HANDLE SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});
    setIsSaving(true);

    const data = new FormData();

    data.append("name", formData.name);
    data.append("price", formData.price);
    data.append("stock", formData.stock);
    data.append("category_id", formData.category_id);
    data.append("description", formData.description ?? "");

    // Outlet admin pusat bisa diubah
    if (isAdminPusat) {
      data.append("outlet_id", formData.outlet_id);
    } else {
      data.append("outlet_id", currentUser?.outlet_id ?? "");
    }

    // Gambar dikirim hanya jika diganti
    if (formData.img instanceof File) {
      data.append("img", formData.img);
    }

    try {
      const response = await updateProduct(id, data);

      if (response.status === 200) {
        toast.success("Produk berhasil diperbarui!");
        navigate("/Admin/produk");
      }
    } catch (error) {
      console.error(error);

      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {});
        toast.error("Periksa kembali data yang dimasukkan.");
      } else {
        toast.error(
          error.response?.data?.message ?? "Gagal memperbarui produk.",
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

  // =========================
  // LOADING
  // =========================
  if (
    isLoadingProduct ||
    loadingCategories ||
    loadingUser ||
    (isAdminPusat && loadingOutlets)
  ) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <p className="text-sm text-gray-500">Memuat data produk...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">Edit Produk</h1>

          <p className="mt-1 text-sm text-gray-400">
            Perbarui informasi produk.
          </p>
        </div>

        <Link
          to="/Admin/produk"
          className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          ← Kembali ke Produk
        </Link>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
      >
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-800">Informasi Produk</h2>

          <p className="mt-1 text-sm text-gray-400">
            Pastikan informasi produk sudah benar.
          </p>
        </div>

        <div className="space-y-5 p-5">
          {/* OUTLET */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Outlet
            </label>

            <select
              name="outlet_id"
              value={
                isAdminPusat
                  ? formData.outlet_id
                  : String(currentUser?.outlet_id ?? "")
              }
              onChange={handleChange}
              disabled={!isAdminPusat || loadingOutlets || errorOutlets}
              className={`${inputClass("outlet_id")} ${
                !isAdminPusat
                  ? "cursor-not-allowed bg-gray-100 text-gray-500"
                  : "bg-white"
              }`}
            >
              {isAdminPusat ? (
                <>
                  <option value="">-- Pilih Outlet --</option>

                  {outlets.map((outlet) => (
                    <option key={outlet.id} value={String(outlet.id)}>
                      {outlet.name}
                    </option>
                  ))}
                </>
              ) : (
                <option value={String(currentUser?.outlet_id ?? "")}>
                  {currentUser?.outlet?.name ||
                    `Outlet ID ${currentUser?.outlet_id ?? "-"}`}
                </option>
              )}
            </select>

            {errors.outlet_id && (
              <p className="mt-1 text-sm text-red-500">{errors.outlet_id[0]}</p>
            )}
          </div>

          {/* NAMA */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Nama Produk
            </label>

            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Nama produk"
              className={inputClass("name")}
            />

            {errors.name && (
              <p className="mt-1 text-sm text-red-500">{errors.name[0]}</p>
            )}
          </div>

          {/* KATEGORI */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Kategori
            </label>

            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              className={inputClass("category_id")}
            >
              <option value="">Pilih kategori</option>

              {filteredCategories.map((cat) => {
                const categoryId = cat.category_id ?? cat.id;
                const categoryName = cat.category ?? cat.name;

                return (
                  <option key={categoryId} value={String(categoryId)}>
                    {categoryName}
                  </option>
                );
              })}
            </select>

            {errors.category_id && (
              <p className="mt-1 text-sm text-red-500">
                {errors.category_id[0]}
              </p>
            )}
          </div>

          {/* HARGA DAN STOK */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Harga
              </label>

              <input
                name="price"
                type="number"
                min="0"
                value={formData.price}
                onChange={handleChange}
                placeholder="Harga produk"
                className={inputClass("price")}
              />

              {errors.price && (
                <p className="mt-1 text-sm text-red-500">{errors.price[0]}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Stok
              </label>

              <input
                name="stock"
                type="number"
                min="0"
                value={formData.stock}
                onChange={handleChange}
                placeholder="Jumlah stok"
                className={inputClass("stock")}
              />

              {errors.stock && (
                <p className="mt-1 text-sm text-red-500">{errors.stock[0]}</p>
              )}
            </div>
          </div>

          {/* DESKRIPSI */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Deskripsi
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Deskripsi produk..."
              rows={4}
              className={`${inputClass("description")} resize-none`}
            />
          </div>

          {/* GAMBAR */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Gambar Produk
            </label>

            {currentImage && (
              <img
                src={currentImage}
                alt="Preview produk"
                className="mb-4 h-40 w-40 rounded-xl border border-gray-200 object-cover"
              />
            )}

            <input
              name="img"
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="block w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-600 hover:file:bg-blue-100"
            />

            <p className="mt-2 text-xs text-gray-400">
              Kosongkan jika tidak ingin mengganti gambar.
            </p>

            {errors.img && (
              <p className="mt-1 text-sm text-red-500">{errors.img[0]}</p>
            )}
          </div>
        </div>

        {/* BUTTON */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 p-5 sm:flex-row sm:justify-end">
          <Link
            to="/Admin/produk"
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
