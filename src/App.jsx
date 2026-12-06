import { Route, Routes } from "react-router-dom"; 
import MainLayout from "./layouts/MainLayout";
import KasirPages from "./pages/kasir/KasirPage";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/adminpages/AdminDashboard";

import KategoriPage from "./pages/adminpages/menuKategori/KategoriPage";
import KategoriForm from "./pages/adminpages/menuKategori/KategoriForm";
import KategoriEdit from "./pages/adminpages/menuKategori/KategoriEdit";

import ProdukPage from "./pages/adminpages/menuProduk/ProdukPage";
import ProductForm from "./pages/adminpages/menuProduk/ProductForm";
import ProductEdit from "./pages/adminpages/menuProduk/ProductEdit";

import VoucherPage from "./pages/adminpages/menuVoucher/VoucherPage";
import VoucherForm from "./pages/adminpages/menuVoucher/VoucherForm";
import VoucherEdit from "./pages/adminpages/menuVoucher/VoucherEdit";

import OutletPage from "./pages/adminpages/menuOutlet/OutletPage";
import OutletForm from "./pages/adminpages/menuOutlet/OutletForm";
import OutletEdit from "./pages/adminpages/menuOutlet/OutletEdit";

import AkunPage from "./pages/adminpages/menuAkun/AkunPage";
import AkunForm from "./pages/adminpages/menuAkun/AkunForm";
import AkunEdit from "./pages/adminpages/menuAkun/AkunEdit";

import TransaksiPage from "./pages/adminpages/menuTransaksi/TransaksiPage";
import TransaksiDetail from "./pages/adminpages/menuTransaksi/TransaksiDetail";

import LoginPage from "./pages/LoginPage";
import LogoutPage from "./pages/LogoutPage";
import RoleRoute from "./components/RoleRoute";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/logout" element={<LogoutPage />} />

      <Route path="/" element={<MainLayout />}>
        <Route index element={<KasirPages />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />

        {/* PRODUK */}
        <Route path="produk" element={<ProdukPage />} />
        <Route path="add-product" element={<ProductForm />} />
        <Route path="edit-product/:id" element={<ProductEdit />} />

        {/* KATEGORI */}
        <Route path="kategori" element={<KategoriPage />} />
        <Route path="add-category" element={<KategoriForm />} />
        <Route path="edit-category/:id" element={<KategoriEdit />} />

        {/* TRANSAKSI */}
        <Route path="transaksi" element={<TransaksiPage />} />
        <Route path="detail-transaction/:id" element={<TransaksiDetail />} />

        {/* KHUSUS ADMIN PUSAT */}
        <Route element={<RoleRoute allowedRoles={["admin_pusat"]} />}>
          {/* OUTLET */}
          <Route path="outlet" element={<OutletPage />} />
          <Route path="add-outlet" element={<OutletForm />} />
          <Route path="edit-outlet/:id" element={<OutletEdit />} />

          {/* AKUN */}
          <Route path="akun" element={<AkunPage />} />
          <Route path="add-account" element={<AkunForm />} />
          <Route path="edit-account/:id" element={<AkunEdit />} />
        </Route>

        <Route path="voucher" element={<VoucherPage />} />
        <Route path="add-voucher" element={<VoucherForm />} />
        <Route path="edit-voucher/:id" element={<VoucherEdit />} />
      </Route>
    </Routes>
  );
}
