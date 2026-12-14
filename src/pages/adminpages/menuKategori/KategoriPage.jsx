import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import ColorOutlet from "../../../components/ColorOutlet";
import SearchFilter from "../../../components/SearchFilter";
import AddButton from "../../../components/AddButton";
import DataTable from "../../../components/table/DataTable";
import TablePagination from "../../../components/table/TablePagination";

export default function KategoriPage() {
  const { getCategories, getCurrentUser, getOutlets, deleteCategory } =
    useProducts();

  const navigate = useNavigate();

  // STATE SEARCH DAN FILTER
  const [keyword, setKeyword] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 8;

  // CURRENT USER
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // GET CATEGORIES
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

  // GET OUTLETS
  const {
    data: outlets = [],
    isLoading: loadingOutlets,
    isError: errorOutlets,
  } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  // NORMALISASI DATA
  const categoryList = Array.isArray(categories)
    ? categories
    : (categories?.data ?? []);

  const outletList = Array.isArray(outlets) ? outlets : (outlets?.data ?? []);

  // NAMA OUTLET
  const getOutletName = (outletId) => {
    const outlet = outletList.find(
      (item) => Number(item.id) === Number(outletId),
    );

    return outlet?.name ?? `Outlet ID ${outletId ?? "-"}`;
  };

  // SEARCH DAN FILTER
  const filteredCategories = categoryList.filter((cat) => {
    const categoryName = cat.category ?? cat.name ?? "";

    const matchKeyword = categoryName
      .toLowerCase()
      .includes(keyword.toLowerCase().trim());

    const matchOutlet =
      !selectedOutlet || Number(cat.outlet_id) === Number(selectedOutlet);

    return matchKeyword && matchOutlet;
  });

  // PAGINATION
  const totalData = filteredCategories.length;
  const totalPages = Math.ceil(totalData / perPage);

  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedCategories = filteredCategories.slice(
    (safeCurrentPage - 1) * perPage,
    safeCurrentPage * perPage,
  );

  // HANDLER SEARCH
  const handleKeywordChange = (value) => {
    setKeyword(value);
    setCurrentPage(1);
  };

  // HANDLER FILTER OUTLET
  const handleOutletChange = (value) => {
    setSelectedOutlet(value);
    setCurrentPage(1);
  };

  // RESET FILTER
  const handleReset = () => {
    setKeyword("");
    setSelectedOutlet("");
    setCurrentPage(1);
  };

  // HAPUS KATEGORI
  const handleDelete = async (categoryId) => {
    try {
      await deleteCategory(categoryId);

      toast.success("Kategori berhasil dihapus");
    } catch (error) {
      toast.error(error.response?.data?.message ?? "Gagal menghapus kategori");

      throw error;
    }
  };

  // KONFIGURASI KOLOM DATATABLE
  const columns = [
    {
      key: "number",
      label: "#",
      cellClassName: "text-gray-400",
      render: (_, index) => (safeCurrentPage - 1) * perPage + index + 1,
    },
    {
      key: "category",
      label: "Nama Kategori",
      render: (cat) => (
        <p className="font-semibold text-gray-800">
          {cat.category ?? cat.name}
        </p>
      ),
    },
    ...(isAdminPusat
      ? [
          {
            key: "outlet",
            label: "Outlet",
            render: (cat) => (
              <ColorOutlet
                name={getOutletName(cat.outlet_id)}
                outletId={cat.outlet_id}
              />
            ),
          },
        ]
      : []),
  ];

  // DATA PAGINATION UNTUK COMPONENT
  const pagination = {
    from: totalData === 0 ? 0 : (safeCurrentPage - 1) * perPage + 1,
    to: Math.min(safeCurrentPage * perPage, totalData),
    total: totalData,
    current_page: safeCurrentPage,
    last_page: Math.max(totalPages, 1),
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

        <AddButton onClick={() => navigate("/admin/add-category")}>
          Tambah Kategori
        </AddButton>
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

      {/* SEARCH FILTER */}
      <SearchFilter
        keyword={keyword}
        onKeywordChange={handleKeywordChange}
        placeholder="Cari nama kategori..."
        filters={
          isAdminPusat
            ? [
                {
                  key: "outlet",
                  value: selectedOutlet,
                  onChange: handleOutletChange,
                  placeholder: errorOutlets
                    ? "Gagal memuat outlet"
                    : "Semua Outlet",
                  options: outletList.map((outlet) => ({
                    value: outlet.id,
                    label: outlet.name,
                  })),
                },
              ]
            : []
        }
        onReset={handleReset}
      />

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

        {/* DATA TABLE */}
        <DataTable
          columns={columns}
          data={paginatedCategories}
          rowKey="category_id"
          isFetching={isFetching}
          actions={{
            onEdit: (cat) =>
              navigate(`/admin/edit-category/${cat.category_id ?? cat.id}`),

            onDelete: (cat) => handleDelete(cat.category_id ?? cat.id),

            deleteTitle: "Hapus Kategori?",

            deleteMessage: (cat) =>
              `Apakah kamu yakin ingin menghapus kategori ${cat.category ?? cat.name}?`,
          }}
          emptyTitle="Kategori tidak ditemukan"
          emptyDescription="Coba gunakan kata kunci atau outlet lain."
        />

        {/* PAGINATION */}
        <TablePagination
          pagination={pagination}
          label="kategori"
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
