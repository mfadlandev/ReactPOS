import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useAccounts } from "../../../context/AccountContext";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import BackButton from "../../../components/BackButton";

export default function AkunEdit() {
  const navigate = useNavigate();
  const { id } = useParams();

  const { getAccountById, updateAccount, getRoles } = useAccounts();
  const { getCurrentUser, getOutlets } = useProducts();

  // USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

  // DATA AKUN
  const {
    data: accountResponse,
    isLoading: loadingAccount,
    isError,
  } = useQuery({
    queryKey: ["account", id],
    queryFn: () => getAccountById(id),
    enabled: !!id,
  });

  // ROLES
  const { data: rolesResponse, isLoading: loadingRoles } = useQuery({
    queryKey: ["roles"],
    queryFn: getRoles,
  });

  const roles = Array.isArray(rolesResponse)
    ? rolesResponse
    : (rolesResponse?.data ?? []);

  const filteredRoles = isAdminPusat
    ? roles
    : roles.filter((role) => role.name === "karyawan");

  // OUTLETS
  const { data: outletsResponse, isLoading: loadingOutlets } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
    enabled: !loadingUser && isAdminPusat,
  });

  const outlets = Array.isArray(outletsResponse)
    ? outletsResponse
    : (outletsResponse?.data ?? []);

  // FORM DATA
  const [formData, setFormData] = useState(null);

  // Inisialisasi form dari data React Query
  const initialFormData = accountResponse
    ? {
        name: accountResponse.name ?? "",
        email: accountResponse.email ?? "",
        password: "",
        role_id: String(accountResponse.role_id ?? ""),
        outlet_id: String(accountResponse.outlet_id ?? ""),
      }
    : null;

  // Gunakan state form jika sudah tersedia.
  // Jika belum, gunakan data awal dari server.
  const currentFormData = formData ?? initialFormData;

  // HANDLE CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const current = prev ?? initialFormData;

      return {
        ...current,
        [name]: value,
        ...(name === "role_id" &&
        roles.find((role) => String(role.id) === String(value))?.name ===
          "admin_pusat"
          ? { outlet_id: "" }
          : {}),
      };
    });
  };

  const selectedRole = roles.find(
    (role) => String(role.id) === String(currentFormData?.role_id),
  );

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        name: currentFormData.name,
        email: currentFormData.email,
        role_id: Number(currentFormData.role_id),
      };

      if (currentFormData.password) {
        payload.password = currentFormData.password;
      }

      if (isAdminPusat) {
        payload.outlet_id =
          selectedRole?.name === "admin_pusat"
            ? null
            : Number(currentFormData.outlet_id);
      }

      await updateAccount({
        id,
        data: payload,
      });

      toast.success("Akun berhasil diperbarui");
      navigate("/admin/akun");
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstError = errors ? Object.values(errors)[0]?.[0] : null;

      toast.error(
        firstError ?? error.response?.data?.message ?? "Gagal memperbarui akun",
      );
    }
  };

  if (loadingUser || loadingAccount || loadingRoles) {
    return <p className="text-gray-500">Memuat data akun...</p>;
  }

  if (isError || !accountResponse || !currentFormData) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        Data akun tidak ditemukan atau gagal dimuat.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Edit Akun</h1>
          <p className="mt-1 text-sm text-gray-400">
            Perbarui informasi akun pengguna.
          </p>
        </div>

        <BackButton to="/admin/akun" />
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {/* NAMA */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Nama Lengkap
          </label>

          <input
            type="text"
            name="name"
            value={currentFormData.name}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Email
          </label>

          <input
            type="email"
            name="email"
            value={currentFormData.email}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* PASSWORD */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Password Baru
          </label>

          <input
            type="password"
            name="password"
            value={currentFormData.password}
            onChange={handleChange}
            minLength={6}
            placeholder="Kosongkan jika tidak ingin mengubah password"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* ROLE */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Role
          </label>

          <select
            name="role_id"
            value={currentFormData.role_id}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="">Pilih Role</option>

            {filteredRoles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {/* OUTLET */}
        {isAdminPusat && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Outlet
            </label>

            <select
              name="outlet_id"
              value={currentFormData.outlet_id}
              onChange={handleChange}
              disabled={loadingOutlets || selectedRole?.name === "admin_pusat"}
              required={selectedRole?.name !== "admin_pusat"}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-gray-100"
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

        {/* BUTTON */}
        <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => navigate("/admin/akun")}
            className="rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200"
          >
            Batal
          </button>

          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
