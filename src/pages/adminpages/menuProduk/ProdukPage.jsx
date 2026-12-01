import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const {
    products,
    pagination,
    isLoading,
    isError,
    isFetching,
    deleteProduct,
    productParams,
    setProductParams,
    getCategories,
  } = useProducts();

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");

  const [selectedOutlet, setSelectedOutlet] = useState("");

  const { getCurrentUser, getOutlets } = useProducts();

  // Ambil user login
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // Ambil outlet khusus admin pusat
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

  // GET CATEGORIES
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // LIVE SEARCH
  const handleKeywordChange = (value) => {
    setKeyword(value);

    setProductParams({
      ...productParams,
      keyword: value,
      category_id: category,
      outlet_id: selectedOutlet,
      page: 1,
    });
  };

  // LIVE FILTER KATEGORI
  const handleCategoryChange = (value) => {
    setCategory(value);

    setProductParams({
      ...productParams,
      keyword,
      category_id: value,
      outlet_id: selectedOutlet,
      page: 1,
    });
  };

  // LIVE FILTER OUTLET
  const handleOutletChange = (value) => {
    setSelectedOutlet(value);

    setProductParams({
      ...productParams,
      keyword,
      category_id: category,
      outlet_id: value,
      page: 1,
    });
  };

  const handleReset = () => {
    setKeyword("");
    setCategory("");
    setSelectedOutlet("");

    setProductParams({
      ...productParams,
      keyword: "",
      category_id: "",
      outlet_id: "",
      page: 1,
    });
  };

  // DELETE PRODUCT

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Apakah kamu yakin ingin menghapus produk ini?",
    );

    if (!confirmDelete) return;

    try {
      await deleteProduct.mutateAsync(id);

      toast.success("Produk berhasil dihapus");
    } catch (error) {
      console.error("DELETE PRODUCT ERROR:", error.response?.data);

      const message =
        error.response?.data?.message ||
        "Terjadi kesalahan saat menghapus produk";

      toast.error(message);
    }
  };

  // LOADING
  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 bg-gray-200 rounded-lg" />
        <div className="h-24 bg-gray-100 rounded-2xl" />
        <div className="h-16 bg-gray-100 rounded-2xl" />
        <div className="h-72 bg-gray-100 rounded-2xl" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
        <p className="font-semibold text-red-600">Gagal memuat data produk</p>
        <p className="text-sm text-red-400 mt-1">
          Silakan coba refresh halaman.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Manajemen Produk
          </h1>

          <p className="text-sm text-gray-400 mt-1">
            Kelola produk, harga, kategori, dan stok outlet.
          </p>
        </div>

        <Link
          to="/admin/add-product"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold shadow-sm shadow-blue-200 transition"
        >
          <span className="text-lg">+</span>
          Tambah Produk
        </Link>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Total Produk */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Produk</p>
          </div>

          <h2 className="text-2xl font-extrabold text-gray-800 mt-4">
            {pagination?.total ?? products?.length ?? 0}
          </h2>

          <p className="text-xs text-gray-400 mt-1">Produk terdaftar</p>
        </div>

        {/* Total Kategori */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Kategori</p>
          </div>

          <h2 className="text-2xl font-extrabold text-gray-800 mt-4">
            {categories?.length ?? 0}
          </h2>

          <p className="text-xs text-gray-400 mt-1">Kategori tersedia</p>
        </div>

        {/* Produk Ditampilkan */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Produk Ditampilkan
            </p>
          </div>

          <h2 className="text-2xl font-extrabold text-gray-800 mt-4">
            {products?.length ?? 0}
          </h2>

          <p className="text-xs text-gray-400 mt-1">Produk pada halaman ini</p>
        </div>
      </div>

      {/* FILTER */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">Cari dan Filter Produk</h2>

          <p className="text-sm text-gray-400 mt-1">
            Temukan produk berdasarkan nama atau kategori.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="flex-1">
            <input
              type="text"
              value={keyword}
              onChange={(e) => handleKeywordChange(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* Category */}
          <div className="w-full lg:w-64">
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
            >
              <option value="">Semua Kategori</option>

              {categories?.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category}
                </option>
              ))}
            </select>
          </div>

          {isAdminPusat && (
            <div className="w-full lg:w-64">
              <select
                value={selectedOutlet}
                onChange={(e) => handleOutletChange(e.target.value)}
                disabled={loadingOutlets || errorOutlets}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
              >
                <option value="">
                  {loadingOutlets
                    ? "Memuat outlet..."
                    : errorOutlets
                      ? "Gagal memuat outlet"
                      : "Semua Outlet"}
                </option>

                {outlets.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>
                    {outlet.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Reset Button */}
          <button
            onClick={handleReset}
            className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-5 py-3 rounded-xl text-sm font-semibold transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-5 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Produk</h2>

            <p className="text-sm text-gray-400 mt-1">
              Data produk yang tersedia di outlet.
            </p>
          </div>

          {isFetching && (
            <span className="text-xs text-blue-600 font-medium">
              Memuat data...
            </span>
          )}
        </div>

        <div
          className={`overflow-x-auto transition ${
            isFetching ? "opacity-60" : ""
          }`}
        >
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">#</th>
                <th className="px-5 py-4 font-semibold">Produk</th>
                <th className="px-5 py-4 font-semibold">Kategori</th>
                <th className="px-5 py-4 font-semibold">Outlet</th>
                <th className="px-5 py-4 font-semibold">Harga</th>
                <th className="px-5 py-4 font-semibold">Stok</th>
                <th className="px-5 py-4 font-semibold text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {products?.map((p, index) => {
                const productId = p.product_id ?? p.id;

                return (
                  <tr key={productId} className="hover:bg-gray-50 transition">
                    {/* Nomor */}
                    <td className="px-5 py-4 text-gray-400">
                      {(pagination?.from ?? 1) + index}
                    </td>

                    {/* Produk */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 min-w-48">
                        <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                          <img
                            src={p.img_url}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {p.name}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Kategori */}
                    <td className="px-5 py-4">
                      <span className="inline-flex bg-purple-50 text-purple-600 px-3 py-1 rounded-lg text-xs font-semibold">
                        {p.category?.category ?? p.category?.name ?? "-"}
                      </span>
                    </td>

                    {/* OUTLET */}
                    <td className="px-5 py-4">
                      <span className="inline-flex whitespace-nowrap rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                        {p.outlet?.name ??
                          p.outlet_name ??
                          `Outlet ID ${p.outlet_id ?? "-"}`}
                      </span>
                    </td>

                    {/* Harga */}
                    <td className="px-5 py-4">
                      <span className="font-semibold text-gray-800 whitespace-nowrap">
                        Rp {Number(p.price).toLocaleString("id-ID")}
                      </span>
                    </td>

                    {/* Stok */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-lg text-xs font-semibold ${
                          Number(p.stock) > 10
                            ? "bg-green-50 text-green-600"
                            : Number(p.stock) > 0
                              ? "bg-yellow-50 text-yellow-600"
                              : "bg-red-50 text-red-600"
                        }`}
                      >
                        {p.stock} stok
                      </span>
                    </td>

                    {/* Aksi */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          to={`/admin/edit-product/${productId}`}
                          className="px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold text-xs transition"
                        >
                          Edit
                        </Link>

                        <button
                          onClick={() => handleDelete(productId)}
                          className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-xs transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Data Kosong */}
              {products?.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-16">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-700">
                        Produk tidak ditemukan
                      </h3>

                      <p className="text-sm text-gray-400 mt-1">
                        Coba gunakan kata kunci atau kategori lain.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 border-t border-gray-100">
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
            produk
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={pagination?.current_page <= 1 || isFetching}
              onClick={() =>
                setProductParams({
                  ...productParams,
                  page: productParams.page - 1,
                })
              }
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition"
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
                setProductParams({
                  ...productParams,
                  page: productParams.page + 1,
                })
              }
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
