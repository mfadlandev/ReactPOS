import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAccounts } from "../../../context/AccountContext";
import { useProducts } from "../../../context/ProductContext";
import toast from "react-hot-toast";
import BackButton from "../../../components/BackButton";

export default function AkunForm() {
  const navigate = useNavigate();

  const { addAccount, getRoles } = useAccounts();
  const { getCurrentUser, getOutlets } = useProducts();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role_id: "",
    outlet_id: "",
  });

  // USER LOGIN
  const { data: userResponse, isLoading: loadingUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
  });

  const currentUser = userResponse?.data ?? userResponse;
  const roleName = currentUser?.role?.name ?? currentUser?.role;
  const isAdminPusat = roleName === "admin_pusat";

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

  const selectedRole = roles.find(
    (role) => String(role.id) === String(formData.role_id),
  );

  // HANDLE CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "role_id" &&
      roles.find((role) => String(role.id) === String(value))?.name ===
        "admin_pusat"
        ? { outlet_id: "" }
        : {}),
    }));
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role_id: Number(formData.role_id),
      };

      if (isAdminPusat) {
        payload.outlet_id =
          selectedRole?.name === "admin_pusat"
            ? null
            : Number(formData.outlet_id);
      }

      await addAccount(payload);

      toast.success("Akun berhasil ditambahkan");
      navigate("/admin/akun");
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstError = errors ? Object.values(errors)[0]?.[0] : null;

      toast.error(
        firstError ?? error.response?.data?.message ?? "Gagal menambahkan akun",
      );
    }
  };

  if (loadingUser || loadingRoles) {
    return <p className="text-gray-500">Memuat form...</p>;
  }

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tambah Akun</h1>

          <p className="mt-1 text-sm text-gray-400">
            Tambahkan akun pengguna baru ke sistem POS.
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
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Masukkan nama lengkap"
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
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="contoh@email.com"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {/* PASSWORD */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Password
          </label>

          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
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
            value={formData.role_id}
            onChange={handleChange}
            required
            disabled={loadingRoles}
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
              value={formData.outlet_id}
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
            Simpan Akun
          </button>
        </div>
      </form>
    </div>
  );
}
