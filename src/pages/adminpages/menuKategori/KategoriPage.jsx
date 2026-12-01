import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function KategoriPage() {
  const { getCategories, getCurrentUser, getOutlets, deleteCategory } =
    useProducts();

  const navigate = useNavigate();

  // State search dan filter outlet
  const [keyword, setKeyword] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");

  // Ambil data user yang sedang login
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;

  const isAdminPusat = roleName === "admin_pusat";

  // Ambil kategori
  const {
    data: categories = [],
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    enabled: !loadingUser,
  });

  // Ambil outlet khusus admin pusat
  const {
    data: outlets = [],
    isLoading: loadingOutlets,
    isError: errorOutlets,
  } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  // Normalisasi data
  const categoryList = Array.isArray(categories)
    ? categories
    : (categories?.data ?? []);

  const outletList = Array.isArray(outlets) ? outlets : (outlets?.data ?? []);

  // Cari nama outlet berdasarkan outlet_id
  const getOutletName = (outletId) => {
    const outlet = outletList.find(
      (item) => Number(item.id) === Number(outletId),
    );

    return outlet?.name ?? `Outlet ID ${outletId ?? "-"}`;
  };

  // SEARCH DAN FILTER OUTLET
  const filteredCategories = categoryList.filter((cat) => {
    const categoryName = cat.category ?? cat.name ?? "";

    // Filter berdasarkan nama kategori
    const matchKeyword = categoryName
      .toLowerCase()
      .includes(keyword.toLowerCase());

    // Filter berdasarkan outlet
    const matchOutlet =
      !selectedOutlet || Number(cat.outlet_id) === Number(selectedOutlet);

    return matchKeyword && matchOutlet;
  });

  // RESET SEARCH DAN FILTER
  const handleReset = () => {
    setKeyword("");
    setSelectedOutlet("");
  };

  // HAPUS KATEGORI
  const handleDelete = async (categoryId) => {
    const confirmed = window.confirm("Yakin ingin menghapus kategori ini?");

    if (!confirmed) return;

    try {
      await deleteCategory(categoryId);

      toast.success("Kategori berhasil dihapus");
    } catch (error) {
      toast.error(error.response?.data?.message ?? "Gagal menghapus kategori");
    }
  };

  // LOADING
  if (loadingUser || isLoading || (isAdminPusat && loadingOutlets)) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-gray-200" />
        <div className="h-24 rounded-2xl bg-gray-100" />
        <div className="h-72 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">Gagal memuat data kategori</p>

        <p className="mt-1 text-sm text-red-400">
          Silakan coba refresh halaman.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Manajemen Kategori
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Kelola kategori produk yang tersedia di outlet.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/Admin/kategori/tambah")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <span className="text-lg">+</span>
          Tambah Kategori
        </button>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Kategori Ditampilkan
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {filteredCategories.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Hasil search dan filter</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Hak Akses</p>

          <h2 className="mt-4 text-xl font-extrabold text-gray-800">
            {isAdminPusat ? "Admin Pusat" : "Admin Outlet"}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            {isAdminPusat
              ? "Mengelola kategori seluruh outlet"
              : "Mengelola kategori outlet sendiri"}
          </p>
        </div>
      </div>

      {/* SEARCH DAN FILTER */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">Cari dan Filter Kategori</h2>

          <p className="mt-1 text-sm text-gray-400">
            Cari kategori berdasarkan nama atau outlet.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row">
          {/* SEARCH */}
          <div className="flex-1">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nama kategori..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* FILTER OUTLET: ADMIN PUSAT */}
          {isAdminPusat && (
            <div className="w-full lg:w-64">
              <select
                value={selectedOutlet}
                onChange={(e) => setSelectedOutlet(e.target.value)}
                disabled={errorOutlets}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
              >
                <option value="">
                  {errorOutlets ? "Gagal memuat outlet" : "Semua Outlet"}
                </option>

                {outletList.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>
                    {outlet.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* RESET */}
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
          >
            Reset
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Kategori</h2>

            <p className="mt-1 text-sm text-gray-400">
              Kategori produk yang tersedia.
            </p>
          </div>

          {isFetching && (
            <span className="text-xs font-medium text-blue-600">
              Memuat data...
            </span>
          )}
        </div>

        {/* TABLE CONTENT */}
        <div
          className={`overflow-x-auto transition ${
            isFetching ? "opacity-60" : ""
          }`}
        >
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">#</th>

                <th className="px-5 py-4 font-semibold">Nama Kategori</th>

                {isAdminPusat && (
                  <th className="px-5 py-4 font-semibold">Outlet</th>
                )}

                <th className="px-5 py-4 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCategories.map((cat, index) => {
                const categoryId = cat.category_id ?? cat.id;
                const categoryName = cat.category ?? cat.name;

                return (
                  <tr key={categoryId} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-400">{index + 1}</td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {categoryName}
                      </p>
                    </td>

                    {isAdminPusat && (
                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                          {getOutletName(cat.outlet_id)}
                        </span>
                      </td>
                    )}

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/Admin/kategori/edit/${categoryId}`)
                          }
                          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(categoryId)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* DATA KOSONG */}
              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={isAdminPusat ? 4 : 3} className="px-5 py-16">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-700">
                        Kategori tidak ditemukan
                      </h3>

                      <p className="mt-1 text-sm text-gray-400">
                        Coba gunakan kata kunci atau outlet lain.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex items-center justify-between border-t border-gray-100 p-5">
          <p className="text-sm text-gray-400">
            Menampilkan{" "}
            <span className="font-semibold text-gray-700">
              {filteredCategories.length}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-gray-700">
              {categoryList.length}
            </span>{" "}
            kategori
          </p>

          <span className="rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
            Kategori Produk
          </span>
        </div>
      </div>
    </div>
  );
}
