import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useOutlets } from "../../../context/OutletContext";
import toast from "react-hot-toast";
import ActionButtons from "../../../components/ActionButton";
import SearchFilter from "../../../components/SearchFilter";

export default function OutletPage() {
  const { outlets, isLoading, isError, isFetching, deleteOutlet } =
    useOutlets();

  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  // LIVE SEARCH
  const filteredOutlets = outlets?.filter((outlet) => {
    const search = keyword.toLowerCase().trim();

    return (
      outlet.name?.toLowerCase().includes(search) ||
      outlet.address?.toLowerCase().includes(search) ||
      outlet.phone?.toLowerCase().includes(search)
    );
  });

  // DELETE OUTLET
  const handleDelete = async (id) => {
    try {
      await deleteOutlet.mutateAsync(id);

      toast.success("Outlet berhasil dihapus");
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Terjadi kesalahan saat menghapus outlet";

      toast.error(message);
      throw error;
    }
  };

  // RESET SEARCH
  const handleReset = () => {
    setKeyword("");
  };

  // STATISTIK
  const totalOutlets = outlets?.length ?? 0;

  const totalProducts =
    outlets?.reduce(
      (total, outlet) => total + Number(outlet.products_count ?? 0),
      0,
    ) ?? 0;

  const totalCategories =
    outlets?.reduce(
      (total, outlet) => total + Number(outlet.categories_count ?? 0),
      0,
    ) ?? 0;

  // LOADING
  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-gray-200" />

        <div className="grid grid-cols-3 gap-4">
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-28 rounded-2xl bg-gray-100" />
        </div>

        <div className="h-16 rounded-2xl bg-gray-100" />
        <div className="h-72 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">Gagal memuat data outlet</p>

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
            Manajemen Outlet
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Kelola informasi dan data seluruh outlet.
          </p>
        </div>

        <Link
          to="/admin/add-outlet"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <span className="text-lg">+</span>
          Tambah Outlet
        </Link>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* TOTAL OUTLET */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Outlet</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {totalOutlets}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Outlet terdaftar</p>
        </div>

        {/* TOTAL PRODUK */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Produk</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {totalProducts}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Produk seluruh outlet</p>
        </div>

        {/* TOTAL KATEGORI */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Kategori</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {totalCategories}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Kategori seluruh outlet</p>
        </div>
      </div>

      {/* FILTER */}
      <div className="space-y-3">
        <div>
          <h2 className="font-bold text-gray-800">Cari Outlet</h2>

          <p className="mt-1 text-sm text-gray-400">
            Temukan outlet berdasarkan nama, alamat, atau nomor telepon.
          </p>
        </div>

        <SearchFilter
          keyword={keyword}
          onKeywordChange={setKeyword}
          placeholder="Cari nama outlet, alamat, atau telepon..."
          onReset={handleReset}
        />
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Outlet</h2>

            <p className="mt-1 text-sm text-gray-400">
              Data seluruh outlet yang terdaftar.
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
                <th className="px-5 py-4 font-semibold">Nama Outlet</th>
                <th className="px-5 py-4 font-semibold">Alamat</th>
                <th className="px-5 py-4 font-semibold">Telepon</th>
                <th className="px-5 py-4 font-semibold">Produk</th>
                <th className="px-5 py-4 font-semibold">Kategori</th>
                <th className="px-5 py-4 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredOutlets?.map((outlet, index) => (
                <tr key={outlet.id} className="transition hover:bg-gray-50">
                  {/* NOMOR */}
                  <td className="px-5 py-4 text-gray-400">{index + 1}</td>

                  {/* NAMA OUTLET */}
                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap font-semibold text-gray-800">
                      {outlet.name}
                    </p>
                  </td>

                  {/* ALAMAT */}
                  <td className="px-5 py-4 text-gray-600">
                    {outlet.address || "-"}
                  </td>

                  {/* TELEPON */}
                  <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                    {outlet.phone || "-"}
                  </td>

                  {/* PRODUK */}
                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                      {outlet.products_count ?? 0} produk
                    </span>
                  </td>

                  {/* KATEGORI */}
                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                      {outlet.categories_count ?? 0} kategori
                    </span>
                  </td>

                  {/* AKSI */}
                  <td className="px-5 py-4">
                    <ActionButtons
                      onEdit={() => navigate(`/admin/edit-outlet/${outlet.id}`)}
                      onDelete={() => handleDelete(outlet.id)}
                      isDeleting={deleteOutlet.isPending}
                      deleteTitle="Hapus Outlet?"
                      deleteMessage={`Apakah kamu yakin ingin menghapus outlet ${outlet.name}?`}
                    />
                  </td>
                </tr>
              ))}

              {/* DATA KOSONG */}
              {filteredOutlets?.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <h3 className="font-semibold text-gray-700">
                      Outlet tidak ditemukan
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      Coba gunakan kata kunci pencarian lain.
                    </p>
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
