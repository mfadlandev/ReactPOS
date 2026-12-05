
import { useState } from "react";
import { Link } from "react-router-dom";
import { useOutlets } from "../../../context/OutletContext";
import toast from "react-hot-toast";

export default function OutletPage() {
  const {
    outlets,
    isLoading,
    isError,
    isFetching,
    deleteOutlet,
  } = useOutlets();

  const [keyword, setKeyword] = useState("");

  // LIVE SEARCH
  const filteredOutlets = outlets?.filter((outlet) => {
    const search = keyword.toLowerCase();

    return (
      outlet.name?.toLowerCase().includes(search) ||
      outlet.address?.toLowerCase().includes(search) ||
      outlet.phone?.toLowerCase().includes(search)
    );
  });

  // DELETE OUTLET
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Apakah kamu yakin ingin menghapus outlet ini?"
    );

    if (!confirmDelete) return;

    try {
      await deleteOutlet.mutateAsync(id);
      toast.success("Outlet berhasil dihapus");
    } catch (error) {
      console.error("DELETE OUTLET ERROR:", error.response?.data);

      const message =
        error.response?.data?.message ||
        "Terjadi kesalahan saat menghapus outlet";

      toast.error(message);
    }
  };

  // LOADING
  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 bg-gray-200 rounded-lg" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-28 bg-gray-100 rounded-2xl" />
          <div className="h-28 bg-gray-100 rounded-2xl" />
          <div className="h-28 bg-gray-100 rounded-2xl" />
        </div>
        <div className="h-16 bg-gray-100 rounded-2xl" />
        <div className="h-72 bg-gray-100 rounded-2xl" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
        <p className="font-semibold text-red-600">
          Gagal memuat data outlet
        </p>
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
            Manajemen Outlet
          </h1>

          <p className="text-sm text-gray-400 mt-1">
            Kelola informasi dan data seluruh outlet.
          </p>
        </div>

        <Link
          to="/admin/add-outlet"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold shadow-sm shadow-blue-200 transition"
        >
          <span className="text-lg">+</span>
          Tambah Outlet
        </Link>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Total Outlet */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Outlet
          </p>

          <h2 className="text-2xl font-extrabold text-gray-800 mt-4">
            {outlets?.length ?? 0}
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            Outlet terdaftar
          </p>
        </div>

        {/* Total Produk */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Produk
          </p>

          <h2 className="text-2xl font-extrabold text-gray-800 mt-4">
            {outlets?.reduce(
              (total, outlet) =>
                total + Number(outlet.products_count ?? 0),
              0
            )}
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            Produk seluruh outlet
          </p>
        </div>

        {/* Total Kategori */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Kategori
          </p>

          <h2 className="text-2xl font-extrabold text-gray-800 mt-4">
            {outlets?.reduce(
              (total, outlet) =>
                total + Number(outlet.categories_count ?? 0),
              0
            )}
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            Kategori seluruh outlet
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">
            Cari Outlet
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Temukan outlet berdasarkan nama, alamat, atau nomor telepon.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nama outlet, alamat, atau telepon..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <button
            onClick={() => setKeyword("")}
            className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-5 py-3 rounded-xl text-sm font-semibold transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {/* TABLE HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-5 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-gray-800">
              Daftar Outlet
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Data seluruh outlet yang terdaftar.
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
                <th className="px-5 py-4 font-semibold">Nama Outlet</th>
                <th className="px-5 py-4 font-semibold">Alamat</th>
                <th className="px-5 py-4 font-semibold">Telepon</th>
                <th className="px-5 py-4 font-semibold">Produk</th>
                <th className="px-5 py-4 font-semibold">Kategori</th>
                <th className="px-5 py-4 font-semibold text-center">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOutlets?.map((outlet, index) => (
                <tr
                  key={outlet.id}
                  className="hover:bg-gray-50 transition"
                >
                  {/* NOMOR */}
                  <td className="px-5 py-4 text-gray-400">
                    {index + 1}
                  </td>

                  {/* NAMA OUTLET */}
                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800 whitespace-nowrap">
                      {outlet.name}
                    </p>
                  </td>

                  {/* ALAMAT */}
                  <td className="px-5 py-4 text-gray-600">
                    {outlet.address || "-"}
                  </td>

                  {/* TELEPON */}
                  <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                    {outlet.phone || "-"}
                  </td>

                  {/* PRODUK */}
                  <td className="px-5 py-4">
                    <span className="inline-flex bg-green-50 text-green-600 px-3 py-1 rounded-lg text-xs font-semibold">
                      {outlet.products_count ?? 0} produk
                    </span>
                  </td>

                  {/* KATEGORI */}
                  <td className="px-5 py-4">
                    <span className="inline-flex bg-purple-50 text-purple-600 px-3 py-1 rounded-lg text-xs font-semibold">
                      {outlet.categories_count ?? 0} kategori
                    </span>
                  </td>

                  {/* AKSI */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        to={`/admin/edit-outlet/${outlet.id}`}
                        className="px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold text-xs transition"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDelete(outlet.id)}
                        disabled={deleteOutlet.isPending}
                        className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-xs transition disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* DATA KOSONG */}
              {filteredOutlets?.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-16">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-700">
                        Outlet tidak ditemukan
                      </h3>

                      <p className="text-sm text-gray-400 mt-1">
                        Coba gunakan kata kunci pencarian lain.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
