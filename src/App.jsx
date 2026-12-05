import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import KasirPages from "./pages/kasir/KasirPage";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/adminpages/AdminDashboard";
import KategoriPage from "./pages/adminpages/menuKategori/KategoriPage";
import ProdukPage from "./pages/adminpages/menuProduk/ProdukPage";
import ProductForm from "./pages/adminpages/menuProduk/ProductForm";
import KategoriForm from "./pages/adminpages/menuKategori/KategoriForm";
import KategoriEdit from "./pages/adminpages/menuKategori/KategoriEdit";
import ProductEdit from "./pages/adminpages/menuProduk/ProductEdit";
import OutletPage from "./pages/adminpages/menuOutlet/OutletPage";
import OutletForm from "./pages/adminpages/menuOutlet/OutletForm";
import OutletEdit from "./pages/adminpages/menuOutlet/OutletEdit";
import LoginPage from "./pages/LoginPage";
import TransaksiPage from "./pages/adminpages/menuTransaksi/TransaksiPage";
import TransaksiDetail from "./pages/adminpages/menuTransaksi/TransaksiDetail";
import LogoutPage from "./pages/LogoutPage";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/" element={<MainLayout />}>
          <Route index element={<KasirPages />}></Route>
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          {/* Default route di dalam AdminLayout */}
          {/* mapping path ke component page, gunakan autocompletion */}
          <Route index element={<AdminDashboard />} />

          {/* produk */}
          <Route path="produk" element={<ProdukPage />} />
          <Route path="add-product" element={<ProductForm />} />
          <Route path="edit-product/:id" element={<ProductEdit />} />

          {/* kategori */}
          <Route path="kategori" element={<KategoriPage />} />
          <Route path="/admin/add-category" element={<KategoriForm />} />
          <Route path="/admin/edit-category/:id" element={<KategoriEdit />} />

          {/* outlet */}
          <Route path="/admin/outlet" element={<OutletPage />} />
          <Route path="/admin/add-outlet" element={<OutletForm />} />
          <Route path="/admin/edit-outlet/:id" element={<OutletEdit />} />

          {/* transaksi */}
          <Route path="transaksi" element={<TransaksiPage />} />
          <Route
            path="/admin/detail-transaction/:id"
            element={<TransaksiDetail />}
          />
        </Route>
      </Routes>
    </>
  );
}
