import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAccounts } from "../../../context/AccountContext";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function AkunPage() {
  const {
    getAccounts,
    accountParams,
    setAccountParams,
    addAccount,
    updateAccount,
    deleteAccount,
    getRoles,
  } = useAccounts();

  const { getCurrentUser, getOutlets } = useProducts();
  const navigate = useNavigate();

  // Ambil user login
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  const [keyword, setKeyword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    password: "",
    role_id: "",
    outlet_id: "",
  };

  const [formData, setFormData] = useState(initialForm);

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
  const { data: rolesResponse, isLoading: loadingRoles } = useQuery({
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

  // LIVE SEARCH
  const filteredAccounts = accounts?.filter((account) => {
    const search = keyword.toLowerCase();

    return (
      account.name?.toLowerCase().includes(search) ||
      account.email?.toLowerCase().includes(search) ||
      account.role?.name?.toLowerCase().includes(search) ||
      account.outlet?.name?.toLowerCase().includes(search)
    );
  });

  const roles = Array.isArray(rolesResponse)
    ? rolesResponse
    : (rolesResponse?.data ?? []);

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  const filteredRoles = isAdminPusat
    ? roles
    : roles.filter((role) => role.name === "karyawan");

  // // SEARCH
  // const handleKeywordChange = (value) => {
  //   setKeyword(value);

  //   setAccountParams({
  //     ...accountParams,
  //     keyword: value,
  //     page: 1,
  //   });
  // };

  // FILTER ROLE
  const handleRoleChange = (value) => {
    setSelectedRole(value);

    setAccountParams({
      ...accountParams,
      role_id: value,
      page: 1,
    });
  };

  // FILTER OUTLET
  const handleOutletChange = (value) => {
    setSelectedOutlet(value);

    setAccountParams({
      ...accountParams,
      outlet_id: value,
      page: 1,
    });
  };

  // RESET FILTER
  const handleReset = () => {
    setKeyword("");
    setSelectedRole("");
    setSelectedOutlet("");

    setAccountParams({
      ...accountParams,
      keyword: "",
      role_id: "",
      outlet_id: "",
      page: 1,
    });
  };

  // FORM
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Jika role menjadi admin pusat, outlet tidak diperlukan
    if (name === "role_id") {
      const selected = roles.find((role) => String(role.id) === String(value));

      if (selected?.name === "admin_pusat") {
        setFormData((prev) => ({
          ...prev,
          role_id: value,
          outlet_id: "",
        }));
      }
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditId(null);
    setFormData(initialForm);
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const selectedRoleData = roles.find(
        (role) => String(role.id) === String(formData.role_id),
      );

      const payload = {
        name: formData.name,
        email: formData.email,
        role_id: Number(formData.role_id),
        outlet_id:
          selectedRoleData?.name === "admin_pusat"
            ? null
            : Number(formData.outlet_id),
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      if (editId) {
        await updateAccount({
          id: editId,
          data: payload,
        });

        toast.success("Akun berhasil diperbarui");
      } else {
        await addAccount(payload);
        toast.success("Akun berhasil ditambahkan");
      }

      closeModal();
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstError = errors ? Object.values(errors)[0]?.[0] : null;

      toast.error(
        firstError ?? error.response?.data?.message ?? "Terjadi kesalahan",
      );
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus akun ini?",
    );

    if (!confirmed) return;

    try {
      await deleteAccount(id);
      toast.success("Akun berhasil dihapus");
    } catch (error) {
      toast.error(error.response?.data?.message ?? "Gagal menghapus akun");
    }
  };

  // Loading
  if (loadingUser || isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-gray-200" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-28 rounded-2xl bg-gray-100" />
          <div className="h-28 rounded-2xl bg-gray-100" />
        </div>
        <div className="h-72 rounded-2xl bg-gray-100" />
      </div>
    );
  }

  // Error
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
          <p className="text-sm font-medium text-gray-500">Total Akun</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {pagination.total ?? 0}
          </h2>

          <p className="mt-1 text-xs text-gray-400">Akun terdaftar</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Admin</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {
              accounts.filter((a) =>
                ["admin_pusat", "admin_outlet"].includes(a.role?.name),
              ).length
            }
          </h2>

          <p className="mt-1 text-xs text-gray-400">Admin pada halaman ini</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Akun Karyawan</p>

          <h2 className="mt-4 text-2xl font-extrabold text-gray-800">
            {accounts.filter((a) => a.role?.name === "karyawan").length}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Karyawan pada halaman ini
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-bold text-gray-800">Cari dan Filter Akun</h2>

          <p className="mt-1 text-sm text-gray-400">
            Temukan akun berdasarkan nama, email, role, atau outlet.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex-1">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nama atau email..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div className="w-full lg:w-56">
            <select
              value={selectedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Semua Role</option>

              {filteredRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>

          {isAdminPusat && (
            <div className="w-full lg:w-56">
              <select
                value={selectedOutlet}
                onChange={(e) => handleOutletChange(e.target.value)}
                disabled={loadingOutlets}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
              >
                <option value="">Semua Outlet</option>

                {outlets.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>
                    {outlet.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleReset}
            className="rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
          >
            Reset
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-gray-800">Daftar Akun</h2>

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
                <th className="px-5 py-4 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredAccounts.map((account, index) => (
                <tr key={account.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4 text-gray-400">
                    {(pagination.from ?? 1) + index}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-semibold text-gray-800">
                      {account.name}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-500">{account.email}</td>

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
                      <button
                        onClick={() =>
                          navigate(`/admin/edit-account/${account.id}`)
                        }
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(account.id)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        Hapus
                      </button>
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
              disabled={pagination.current_page <= 1 || isFetching}
              onClick={() =>
                setAccountParams({
                  ...accountParams,
                  page: accountParams.page - 1,
                })
              }
              className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            <span className="text-sm font-semibold text-gray-700">
              {pagination.current_page ?? 1} / {pagination.last_page ?? 1}
            </span>

            <button
              disabled={
                pagination.current_page >= pagination.last_page || isFetching
              }
              onClick={() =>
                setAccountParams({
                  ...accountParams,
                  page: accountParams.page + 1,
                })
              }
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-gray-800">
                  {editId ? "Edit Akun" : "Tambah Akun"}
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  {editId
                    ? "Perbarui informasi akun pengguna."
                    : "Tambahkan akun pengguna baru."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="text-2xl text-gray-400 transition hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Nama Lengkap
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="contoh@email.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editId}
                  minLength={6}
                  placeholder={
                    editId
                      ? "Kosongkan jika tidak diubah"
                      : "Minimal 6 karakter"
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Role
                </label>

                <select
                  name="role_id"
                  value={formData.role_id}
                  onChange={handleChange}
                  required
                  disabled={loadingRoles}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="">Pilih Role</option>

                  {filteredRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </div>

              {isAdminPusat && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Outlet
                  </label>

                  <select
                    name="outlet_id"
                    value={formData.outlet_id}
                    onChange={handleChange}
                    disabled={
                      loadingOutlets ||
                      roles.find(
                        (role) => String(role.id) === String(formData.role_id),
                      )?.name === "admin_pusat"
                    }
                    required={
                      roles.find(
                        (role) => String(role.id) === String(formData.role_id),
                      )?.name !== "admin_pusat"
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-gray-100"
                  >
                    <option value="">Pilih Outlet</option>

                    {outlets.map((outlet) => (
                      <option key={outlet.id} value={outlet.id}>
                        {outlet.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  {editId ? "Simpan Perubahan" : "Tambah Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
