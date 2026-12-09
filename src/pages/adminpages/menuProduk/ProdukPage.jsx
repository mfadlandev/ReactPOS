import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import ActionButtons from "../../../components/ActionButton";
import SearchFilter from "../../../components/SearchFilter";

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
  const navigate = useNavigate();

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
  const { data: outletsResponse } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  // GET CATEGORIES
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const categories = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : (categoriesResponse?.data ?? []);

  // FILTER KATEGORI BERDASARKAN OUTLET DAN HILANGKAN NAMA DUPLIKAT
  const filteredCategories = selectedOutlet
    ? categories.filter(
        (cat) => String(cat.outlet_id) === String(selectedOutlet),
      )
    : categories;

  const categoryOptions = [
    ...new Map(
      filteredCategories.map((cat) => {
        const categoryName = cat.category ?? cat.name;

        return [
          categoryName?.toLowerCase().trim(),
          {
            value: categoryName,
            label: categoryName,
          },
        ];
      }),
    ).values(),
  ];

  // LIVE SEARCH
  const handleKeywordChange = (value) => {
    setKeyword(value);

    setProductParams((prev) => ({
      ...prev,
      keyword: value,
      page: 1,
    }));
  };

  // LIVE FILTER KATEGORI
  const handleCategoryChange = (value) => {
    setCategory(value);

    setProductParams((prev) => ({
      ...prev,
      category_name: value,
      category_id: "",
      page: 1,
    }));
  };

  // LIVE FILTER OUTLET
  const handleOutletChange = (value) => {
    setSelectedOutlet(value);
    setCategory("");

    setProductParams((prev) => ({
      ...prev,
      outlet_id: value,
      category_name: "",
      category_id: "",
      page: 1,
    }));
  };

  // RESET FILTER
  const handleReset = () => {
    setKeyword("");
    setCategory("");
    setSelectedOutlet("");

    setProductParams((prev) => ({
      ...prev,
      keyword: "",
      category_name: "",
      category_id: "",
      outlet_id: "",
      page: 1,
    }));
  };

  // DELETE PRODUCT

  const handleDelete = async (id) => {
    try {
      await deleteProduct.mutateAsync(id);

      toast.success("Produk berhasil dihapus");
    } catch (error) {
      console.error("DELETE PRODUCT ERROR:", error.response?.data);

      const message =
        error.response?.data?.message ||
        "Terjadi kesalahan saat menghapus produk";

      toast.error(message);

      throw error;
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
            {categoryOptions.length}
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

      <SearchFilter
        keyword={keyword}
        onKeywordChange={handleKeywordChange}
        placeholder="Cari nama produk..."
        filters={[
          {
            key: "category",
            value: category,
            onChange: handleCategoryChange,
            placeholder: "Semua Kategori",
            options: categoryOptions,
          },
          ...(isAdminPusat
            ? [
                {
                  key: "outlet",
                  value: selectedOutlet,
                  onChange: handleOutletChange,
                  placeholder: "Semua Outlet",
                  options: outlets.map((outlet) => ({
                    value: outlet.id,
                    label: outlet.name,
                  })),
                },
              ]
            : []),
        ]}
        onReset={handleReset}
      />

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
                      <ActionButtons
                        onEdit={() =>
                          navigate(`/admin/edit-product/${productId}`)
                        }
                        onDelete={() => handleDelete(productId)}
                        isDeleting={deleteProduct.isPending}
                        deleteTitle="Hapus Produk?"
                        deleteMessage={`Apakah kamu yakin ingin menghapus produk ${p.name}?`}
                      />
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
