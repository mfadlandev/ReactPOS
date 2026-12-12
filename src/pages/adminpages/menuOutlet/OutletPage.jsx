import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOutlets } from "../../../context/OutletContext";
import toast from "react-hot-toast";

import SearchFilter from "../../../components/SearchFilter";
import AddButton from "../../../components/AddButton";
import DataTable from "../../../components/table/DataTable";

export default function OutletPage() {
  const { outlets, isLoading, isError, isFetching, deleteOutlet } =
    useOutlets();

  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  // LIVE SEARCH
  const filteredOutlets = (outlets ?? []).filter((outlet) => {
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

  // KONFIGURASI KOLOM DATATABLE
  const columns = [
    {
      key: "number",
      label: "#",
      cellClassName: "text-gray-400",
      render: (_, index) => index + 1,
    },
    {
      key: "name",
      label: "Nama Outlet",
      render: (outlet) => (
        <p className="whitespace-nowrap font-semibold text-gray-800">
          {outlet.name}
        </p>
      ),
    },
    {
      key: "address",
      label: "Alamat",
      cellClassName: "text-gray-600",
      render: (outlet) => outlet.address || "-",
    },
    {
      key: "phone",
      label: "Telepon",
      cellClassName: "whitespace-nowrap text-gray-600",
      render: (outlet) => outlet.phone || "-",
    },
    {
      key: "products_count",
      label: "Produk",
      render: (outlet) => (
        <span className="inline-flex rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
          {outlet.products_count ?? 0} produk
        </span>
      ),
    },
    {
      key: "categories_count",
      label: "Kategori",
      render: (outlet) => (
        <span className="inline-flex rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
          {outlet.categories_count ?? 0} kategori
        </span>
      ),
    },
  ];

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

        <AddButton onClick={() => navigate("/admin/add-outlet")}>
          Tambah Outlet
        </AddButton>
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

        {/* DATA TABLE */}
        <DataTable
          columns={columns}
          data={filteredOutlets}
          rowKey="id"
          isFetching={isFetching}
          actions={{
            onEdit: (outlet) => navigate(`/admin/edit-outlet/${outlet.id}`),

            onDelete: (outlet) => handleDelete(outlet.id),

            isDeleting: deleteOutlet.isPending,

            deleteTitle: "Hapus Outlet?",

            deleteMessage: (outlet) =>
              `Apakah kamu yakin ingin menghapus outlet ${outlet.name}?`,
          }}
          emptyTitle="Outlet tidak ditemukan"
          emptyDescription="Coba gunakan kata kunci pencarian lain."
        />
      </div>
    </div>
  );
}
