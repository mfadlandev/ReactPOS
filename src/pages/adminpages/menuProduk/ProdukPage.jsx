import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";

import SearchFilter from "../../../components/SearchFilter";
import AddButton from "../../../components/AddButton";
import DataTable from "../../../components/table/DataTable";
import TablePagination from "../../../components/table/TablePagination";

export default function ProdukPage() {
  const {
    products,
    pagination,
    isLoading,
    isError,
    isFetching,
    deleteProduct,
    setProductParams,
    getCategories,
    getCurrentUser,
    getOutlets,
  } = useProducts();

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");

  const navigate = useNavigate();

  // USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // OUTLETS
  const { data: outletsResponse } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  // CATEGORIES
  const { data: categoriesResponse } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const categories = Array.isArray(categoriesResponse)
    ? categoriesResponse
    : (categoriesResponse?.data ?? []);

  // FILTER KATEGORI BERDASARKAN OUTLET
  const filteredCategories = selectedOutlet
    ? categories.filter(
        (cat) => String(cat.outlet_id) === String(selectedOutlet),
      )
    : categories;

  // HILANGKAN NAMA KATEGORI DUPLIKAT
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

  // FILTER KATEGORI
  const handleCategoryChange = (value) => {
    setCategory(value);

    setProductParams((prev) => ({
      ...prev,
      category_name: value,
      category_id: "",
      page: 1,
    }));
  };

  // FILTER OUTLET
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
        <div className="h-8 w-48 rounded-lg bg-gray-200" />
        <div className="h-24 rounded-2xl bg-gray-100" />
        <div className="h-16 rounded-2xl bg-gray-100" />
        <div className="h-72 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">Gagal memuat data produk</p>
        <p className="mt-1 text-sm text-red-400">
          Silakan coba refresh halaman.
        </p>
      </div>
    );
  }

  // KOLOM DATATABLE
  const columns = [
    {
      key: "number",
      label: "#",
      cellClassName: "text-gray-400",
      render: (_, index) => (pagination?.from ?? 1) + index,
    },
    {
      key: "product",
      label: "Produk",
      render: (p) => (
        <div className="flex min-w-48 items-center gap-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
            <img
              src={p.img_url}
              alt={p.name}
              className="h-full w-full object-cover"
            />
          </div>

          <p className="font-semibold text-gray-800">{p.name}</p>
        </div>
      ),
    },
    {
      key: "category",
      label: "Kategori",
      render: (p) => (
        <span className="inline-flex rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
          {p.category?.category ?? p.category?.name ?? "-"}
        </span>
      ),
    },
    {
      key: "outlet",
      label: "Outlet",
      render: (p) => (
        <span className="inline-flex whitespace-nowrap rounded-lg bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
          {p.outlet?.name ?? p.outlet_name ?? `Outlet ID ${p.outlet_id ?? "-"}`}
        </span>
      ),
    },
    {
      key: "price",
      label: "Harga",
      render: (p) => (
        <span className="whitespace-nowrap font-semibold text-gray-800">
          Rp {Number(p.price).toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "stock",
      label: "Stok",
      render: (p) => (
        <span
          className={`inline-flex rounded-lg px-3 py-1 text-xs font-semibold ${
            Number(p.stock) > 10
              ? "bg-green-50 text-green-600"
              : Number(p.stock) > 0
                ? "bg-yellow-50 text-yellow-600"
                : "bg-red-50 text-red-600"
          }`}
        >
          {p.stock} stok
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Manajemen Produk
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Kelola produk, harga, kategori, dan stok outlet.
          </p>
        </div>

        <AddButton onClick={() => navigate("/admin/add-product")}>
          Tambah Produk
        </AddButton>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Produk</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination?.total ?? products?.length ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Produk terdaftar</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Kategori</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {categoryOptions.length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Kategori tersedia</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Produk Ditampilkan
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {products?.length ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Produk pada halaman ini</p>
        </div>
      </div>

      {/* SEARCH FILTER */}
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
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Produk</h2>

            <p className="mt-1 text-sm text-gray-400">
              Data produk yang tersedia di outlet.
            </p>
          </div>

          {isFetching && (
            <span className="text-xs font-medium text-blue-600">
              Memuat data...
            </span>
          )}
        </div>

        <DataTable
          columns={columns}
          data={products ?? []}
          rowKey="product_id"
          isFetching={isFetching}
          actions={{
            onEdit: (p) =>
              navigate(`/admin/edit-product/${p.product_id ?? p.id}`),
            onDelete: (p) => handleDelete(p.product_id ?? p.id),
            isDeleting: deleteProduct.isPending,
            deleteTitle: "Hapus Produk?",
            deleteMessage: (p) =>
              `Apakah kamu yakin ingin menghapus produk ${p.name}?`,
          }}
          emptyTitle="Produk tidak ditemukan"
          emptyDescription="Coba gunakan kata kunci atau kategori lain."
        />

        {/* PAGINATION */}
        <TablePagination
          pagination={pagination}
          isFetching={isFetching}
          label="produk"
          onPageChange={(page) =>
            setProductParams((prev) => ({
              ...prev,
              page,
            }))
          }
        />
      </div>
    </div>
  );
}
