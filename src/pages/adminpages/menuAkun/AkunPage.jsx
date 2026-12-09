import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAccounts } from "../../../context/AccountContext";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ActionButtons from "../../../components/ActionButton";
import SearchFilter from "../../../components/SearchFilter";

export default function AkunPage() {
  const {
    getAccounts,
    accountParams,
    setAccountParams,
    deleteAccount,
    getRoles,
  } = useAccounts();

  const { getCurrentUser, getOutlets } = useProducts();
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");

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

  const accounts = accountsResponse?.data ?? [];
  const pagination = accountsResponse ?? {};

  const roles = Array.isArray(rolesResponse)
    ? rolesResponse
    : rolesResponse?.data ?? [];

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : outletsResponse?.data ?? [];

  // ROLE YANG BISA DIPILIH
  const filteredRoles = isAdminPusat
    ? roles
    : roles.filter((role) => role.name === "karyawan");

  // LIVE SEARCH
  const filteredAccounts = accounts.filter((account) => {
    const search = keyword.toLowerCase();

    return (
      account.name?.toLowerCase().includes(search) ||
      account.email?.toLowerCase().includes(search) ||
      account.role?.name?.toLowerCase().includes(search) ||
      account.outlet?.name?.toLowerCase().includes(search)
    );
  });

  // FILTER CHANGE
  const handleFilterChange = (name, value) => {
    if (name === "role_id") {
      setSelectedRole(value);
    }

    if (name === "outlet_id") {
      setSelectedOutlet(value);
    }

    setAccountParams((prev) => ({
      ...prev,
      [name]: value,
      page: 1,
    }));
  };

  // RESET FILTER
  const handleReset = () => {
    setKeyword("");
    setSelectedRole("");
    setSelectedOutlet("");

    setAccountParams((prev) => ({
      ...prev,
      keyword: "",
      role_id: "",
      outlet_id: "",
      page: 1,
    }));
  };

  // DELETE ACCOUNT
  const handleDelete = async (id) => {
    try {
      await deleteAccount(id);
      toast.success("Akun berhasil dihapus");
    } catch (error) {
      toast.error(
        error.response?.data?.message ?? "Gagal menghapus akun",
      );

      throw error;
    }
  };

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
        <p className="font-semibold text-red-600">
          Gagal memuat data akun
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
            Manajemen Akun
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Kelola akun pengguna dan hak akses POS.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/add-account")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
        >
          <span className="text-lg">+</span>
          Tambah Akun
        </button>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Akun
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination.total ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Akun terdaftar
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Admin
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {
              accounts.filter((account) =>
                ["admin_pusat", "admin_outlet"].includes(
                  account.role?.name,
                ),
              ).length
            }
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Admin pada halaman ini
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Akun Karyawan
          </p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {
              accounts.filter(
                (account) => account.role?.name === "karyawan",
              ).length
            }
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Karyawan pada halaman ini
          </p>
        </div>
      </div>

      {/* SEARCH FILTER */}
      <div>
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">
            Cari dan Filter Akun
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Temukan akun berdasarkan nama, email, role, atau outlet.
          </p>
        </div>

        <SearchFilter
          keyword={keyword}
          onKeywordChange={setKeyword}
          placeholder="Cari nama, email, role, atau outlet..."
          filters={[
            {
              key: "role",
              value: selectedRole,
              placeholder: "Semua Role",
              onChange: (value) =>
                handleFilterChange("role_id", value),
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
                    onChange: (value) =>
                      handleFilterChange("outlet_id", value),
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
        {/* TABLE HEADER */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">
              Daftar Akun
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Data akun pengguna POS.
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
                <th className="px-5 py-2 font-semibold">#</th>
                <th className="px-5 py-2 font-semibold">Nama</th>
                <th className="px-5 py-4 font-semibold">Email</th>
                <th className="px-5 py-4 font-semibold">Role</th>
                <th className="px-5 py-4 font-semibold">Outlet</th>
                <th className="px-5 py-4 text-center font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredAccounts.map((account, index) => (
                <tr
                  key={account.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-5 py-4 text-gray-400">
                    {(pagination.from ?? 1) + index}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">
                      {account.name}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {account.email}
                  </td>

                  <td className="px-5 py-4">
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
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex whitespace-nowrap rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                      {account.outlet?.name ?? "Pusat"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <ActionButtons
                        onEdit={() =>
                          navigate(`/admin/edit-account/${account.id}`)
                        }
                        onDelete={() => handleDelete(account.id)}
                        deleteTitle="Hapus Akun?"
                        deleteMessage={`Apakah kamu yakin ingin menghapus akun ${account.name}?`}
                      />
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAccounts.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-16">
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-700">
                        Akun tidak ditemukan
                      </h3>

                      <p className="mt-1 text-sm text-gray-400">
                        Coba gunakan kata kunci atau filter lain.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 p-5 sm:flex-row">
          <p className="text-sm text-gray-400">
            Menampilkan{" "}
            <span className="font-semibold text-gray-700">
              {pagination.from ?? 0}
            </span>{" "}
            sampai{" "}
            <span className="font-semibold text-gray-700">
              {pagination.to ?? 0}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-gray-700">
              {pagination.total ?? 0}
            </span>{" "}
            akun
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={
                (pagination.current_page ?? 1) <= 1 || isFetching
              }
              onClick={() =>
                setAccountParams((prev) => ({
                  ...prev,
                  page: Math.max(1, prev.page - 1),
                }))
              }
              className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            <span className="text-sm font-semibold text-gray-700">
              {pagination.current_page ?? 1} /{" "}
              {pagination.last_page ?? 1}
            </span>

            <button
              disabled={
                (pagination.current_page ?? 1) >=
                  (pagination.last_page ?? 1) || isFetching
              }
              onClick={() =>
                setAccountParams((prev) => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}