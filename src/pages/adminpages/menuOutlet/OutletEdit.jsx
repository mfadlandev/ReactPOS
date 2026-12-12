import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useOutlets } from "../../../context/OutletContext";
import toast from "react-hot-toast";
import BackButton from "../../../components/BackButton";

export default function OutletEdit() {
  const { id } = useParams();

  const { getOutletById, updateOutlet } = useOutlets();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // GET DETAIL OUTLET
  const {
    data: outlet,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["outlet", id],
    queryFn: () => getOutletById(id),
    enabled: !!id,
  });

  // MENGISI FORM DENGAN DATA OUTLET
  useEffect(() => {
    if (outlet) {
      setFormData({
        name: outlet.name ?? "",
        address: outlet.address ?? "",
        phone: outlet.phone ?? "",
      });
    }
  }, [outlet]);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // SUBMIT UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Nama outlet wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);

      await updateOutlet({
        id,
        data: formData,
      });

      toast.success("Outlet berhasil diperbarui");

      navigate("/admin/outlet");
    } catch (error) {
      console.error("UPDATE OUTLET ERROR:", error.response?.data);

      toast.error(error.response?.data?.message || "Gagal memperbarui outlet");
    } finally {
      setIsSubmitting(false);
    }
  };

  // LOADING
  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-48 bg-gray-200 rounded-lg" />
        <div className="h-80 bg-gray-100 rounded-2xl" />
      </div>
    );
  }

  // ERROR
  if (isError || !outlet) {
    return (
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
        <p className="font-semibold text-red-600">Gagal memuat data outlet</p>

        <p className="text-sm text-red-400 mt-1">
          Data outlet tidak ditemukan atau terjadi kesalahan.
        </p>

        <Link
          to="/admin/outlet"
          className="inline-block mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          Kembali ke daftar outlet
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-800">Edit Outlet</h1>

          <p className="mt-1 text-sm text-gray-400">
            Perbarui informasi outlet yang sudah terdaftar.
          </p>
        </div>

        <BackButton to="/admin/outlet" />
      </div>

      {/* FORM */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">Informasi Outlet</h2>

          <p className="text-sm text-gray-400 mt-1">
            Ubah informasi outlet sesuai kebutuhan.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-5">
            {/* NAMA OUTLET */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nama Outlet <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Masukkan nama outlet"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            {/* ALAMAT */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Alamat Outlet
              </label>

              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Masukkan alamat lengkap outlet..."
                rows="3"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none"
              />
            </div>

            {/* TELEPON */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Nomor Telepon
              </label>

              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Masukkan nomor telepon"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          {/* BUTTON */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 p-5 border-t border-gray-100">
            <Link
              to="/admin/outlet"
              className="px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold text-center transition"
            >
              Batal
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-200 transition disabled:opacity-50"
            >
              {isSubmitting ? "Memperbarui..." : "Update Outlet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
