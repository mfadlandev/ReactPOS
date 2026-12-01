
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../context/ProductContext";

export default function KategoriPage() {
  const { getCategories } = useProducts();

  const {
    data: categories = [],
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  // LOADING
  if (isLoading) {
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
        <p className="font-semibold text-red-600">
          Gagal memuat data kategori
        </p>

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
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <span className="text-lg">+</span>
          Tambah Kategori
        </button>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* TOTAL KATEGORI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Total Kategori
            </p>

            <div className="rounded-xl bg-purple-50 px-3 py-2 text-sm font-bold text-purple-600">
              CAT
            </div>
          </div>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {categories.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Kategori terdaftar
          </p>
        </div>

        {/* STATUS KATEGORI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Kategori Ditampilkan
            </p>

            <div className="rounded-xl bg-green-50 px-3 py-2 text-sm font-bold text-green-600">
              DATA
            </div>
          </div>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {categories.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Data kategori pada halaman ini
          </p>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">
              Daftar Kategori
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Kategori produk yang tersedia di outlet.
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
                <th className="px-5 py-4 font-semibold">
                  #
                </th>

                <th className="px-5 py-4 font-semibold">
                  Nama Kategori
                </th>

                <th className="px-5 py-4 text-center font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {categories.map((cat, index) => (
                <tr
                  key={cat.category_id}
                  className="transition hover:bg-gray-50"
                >
                  {/* NOMOR */}
                  <td className="px-5 py-4 text-gray-400">
                    {index + 1}
                  </td>

                  {/* NAMA KATEGORI */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">

                      <div>
                        <p className="font-semibold text-gray-800">
                          {cat.category}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* AKSI */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">

                      <button
                        type="button"
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        Hapus
                      </button>

                    </div>
                  </td>
                </tr>
              ))}

              {/* DATA KOSONG */}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-16">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-700">
                        Kategori tidak ditemukan
                      </h3>

                      <p className="mt-1 text-sm text-gray-400">
                        Belum ada kategori yang terdaftar.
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
            Total{" "}
            <span className="font-semibold text-gray-700">
              {categories.length}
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
