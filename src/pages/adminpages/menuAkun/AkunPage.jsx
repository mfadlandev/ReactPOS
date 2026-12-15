import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAccounts } from "../../../context/AccountContext";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ColorOutlet from "../../../components/ColorOutlet";
import SearchFilter from "../../../components/SearchFilter";
import AddButton from "../../../components/AddButton";
import DataTable from "../../../components/table/DataTable";
import TablePagination from "../../../components/table/TablePagination";

export default function AkunPage() {
  const {
    getAccounts,
    accountParams,
    deleteAccount,
    getRoles,
  } = useAccounts();

  const { getCurrentUser, getOutlets } = useProducts();

  const navigate = useNavigate();

  // STATE SEARCH DAN FILTER
  const [keyword, setKeyword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const perPage = 8;

  // USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // GET ACCOUNTS
  const {
    data: accountsResponse,
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["accounts", accountParams],
    queryFn: getAccounts,
    enabled: !loadingUser,
  });

  // GET ROLES
  const { data: rolesResponse } = useQuery({
    queryKey: ["roles"],
    queryFn: getRoles,
  });

  // GET OUTLETS
  const { data: outletsResponse, isLoading: loadingOutlets } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  // DATA
  const accounts = accountsResponse?.data ?? [];
  const pagination = accountsResponse ?? {};

  const roles = Array.isArray(rolesResponse)
    ? rolesResponse
    : (rolesResponse?.data ?? []);

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  // FILTER ROLE BERDASARKAN HAK AKSES
  const filteredRoles = isAdminPusat
    ? roles
    : roles.filter((role) => role.name === "karyawan");

  // LIVE SEARCH
  const search = keyword.toLowerCase().trim();

  const filteredAccounts = accounts.filter((account) => {
    const matchKeyword =
      account.name?.toLowerCase().includes(search) ||
      account.email?.toLowerCase().includes(search) ||
      account.role?.name?.toLowerCase().includes(search) ||
      account.outlet?.name?.toLowerCase().includes(search);

    const matchRole = !selectedRole || String(account.role_id) === selectedRole;

    const matchOutlet =
      !selectedOutlet || String(account.outlet_id) === selectedOutlet;

    return matchKeyword && matchRole && matchOutlet;
  });

  // PAGINATION
  const totalData = filteredAccounts.length;
  const totalPages = Math.ceil(totalData / perPage);

  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedAccounts = filteredAccounts.slice(
    (safeCurrentPage - 1) * perPage,
    safeCurrentPage * perPage,
  );

  const tablePagination = {
    from: totalData === 0 ? 0 : (safeCurrentPage - 1) * perPage + 1,
    to: Math.min(safeCurrentPage * perPage, totalData),
    total: totalData,
    current_page: safeCurrentPage,
    last_page: Math.max(totalPages, 1),
  };

  // FILTER CHANGE
  const handleFilterChange = (name, value) => {
    if (name === "role_id") {
      setSelectedRole(value);
    }

    if (name === "outlet_id") {
      setSelectedOutlet(value);
    }

    setCurrentPage(1);
  };

  // SEARCH CHANGE
  const handleSearchChange = (value) => {
    setKeyword(value);
    setCurrentPage(1);
  };

  // RESET FILTER
  const handleReset = () => {
    setKeyword("");
    setSelectedRole("");
    setSelectedOutlet("");
    setCurrentPage(1);
  };

  // DELETE ACCOUNT
  const handleDelete = async (id) => {
    try {
      await deleteAccount(id);
      toast.success("Akun berhasil dihapus");
    } catch (error) {
      toast.error(error.response?.data?.message ?? "Gagal menghapus akun");

      throw error;
    }
  };

  // STATISTIK
  const totalAdmins = accounts.filter((account) =>
    ["admin_pusat", "admin_outlet"].includes(account.role?.name),
  ).length;

  const totalEmployees = accounts.filter(
    (account) => account.role?.name === "karyawan",
  ).length;

  // TABLE COLUMNS
  const columns = [
    {
      key: "number",
      label: "#",
      render: (_, index) => (safeCurrentPage - 1) * perPage + index + 1,
    },
    {
      key: "name",
      label: "Nama",
      render: (account) => (
        <p className="font-semibold text-gray-800">{account.name}</p>
      ),
    },
    {
      key: "email",
      label: "Email",
      render: (account) => (
        <span className="text-gray-500">{account.email}</span>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (account) => (
        <span
          className={`inline-flex whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold ${
            account.role?.name === "admin_pusat"
              ? "bg-purple-50 text-purple-600"
              : account.role?.name === "admin_outlet"
                ? "bg-blue-50 text-blue-600"
                : "bg-green-50 text-green-600"
          }`}
        >
          {account.role?.name?.replaceAll("_", " ") ?? "-"}
        </span>
      ),
    },
    {
      key: "outlet",
      label: "Outlet",
      render: (account) => (
        <ColorOutlet
          name={account.outlet?.name ?? "Pusat"}
          outletId={account.outlet_id ?? account.outlet?.id}
        />
      ),
    },
  ];

  // LOADING
  if (loadingUser || isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-gray-200" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-28 rounded-2xl bg-gray-100" />
        </div>

        <div className="h-72 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // ERROR
  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-600">Gagal memuat data akun</p>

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
            Manajemen Akun
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Kelola akun pengguna dan hak akses POS.
          </p>
        </div>

        <AddButton onClick={() => navigate("/admin/add-account")}>
          Tambah Akun
        </AddButton>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Akun</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination.total ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Akun terdaftar</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Admin</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {totalAdmins}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Admin pada data yang dimuat
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Akun Karyawan</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {totalEmployees}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Karyawan pada data yang dimuat
          </p>
        </div>
      </div>

      {/* SEARCH FILTER */}
      <div>
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">Cari dan Filter Akun</h2>

          <p className="mt-1 text-sm text-gray-400">
            Temukan akun berdasarkan nama, email, role, atau outlet.
          </p>
        </div>

        <SearchFilter
          keyword={keyword}
          onKeywordChange={handleSearchChange}
          placeholder="Cari nama, email, role, atau outlet..."
          filters={[
            {
              key: "role",
              value: selectedRole,
              placeholder: "Semua Role",
              onChange: (value) => handleFilterChange("role_id", value),
              options: filteredRoles.map((role) => ({
                value: String(role.id),
                label: role.name.replaceAll("_", " "),
              })),
            },
            ...(isAdminPusat
              ? [
                  {
                    key: "outlet",
                    value: selectedOutlet,
                    placeholder: loadingOutlets
                      ? "Memuat outlet..."
                      : "Semua Outlet",
                    onChange: (value) => handleFilterChange("outlet_id", value),
                    options: outlets.map((outlet) => ({
                      value: String(outlet.id),
                      label: outlet.name,
                    })),
                  },
                ]
              : []),
          ]}
          onReset={handleReset}
        />
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Akun</h2>

            <p className="mt-1 text-sm text-gray-400">
              Menampilkan {tablePagination.from}–{tablePagination.to} dari{" "}
              {tablePagination.total} akun.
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
          data={paginatedAccounts}
          rowKey="id"
          loading={isLoading}
          isFetching={isFetching}
          actions={{
            onEdit: (account) => navigate(`/admin/edit-account/${account.id}`),

            onDelete: (account) => handleDelete(account.id),

            deleteTitle: "Hapus Akun?",
            deleteMessage: (account) =>
              `Apakah kamu yakin ingin menghapus akun ${account.name}?`,
          }}
          emptyTitle="Akun tidak ditemukan"
          emptyDescription="Coba gunakan kata kunci atau filter lain."
        />

        {/* PAGINATION */}
        <TablePagination
          pagination={tablePagination}
          isFetching={isFetching}
          label="akun"
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
