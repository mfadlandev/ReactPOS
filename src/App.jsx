import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import KasirPages from "./pages/kasir/KasirPage";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/adminpages/AdminDashboard";
import AboutPage from "./pages/adminpages/AboutPage";
import KategoriPage from "./pages/adminpages/menuKategori/KategoriPage";
import ProdukPage from "./pages/adminpages/menuProduk/ProdukPage";
import TransaksiPage from "./pages/adminpages/menuTransaksi/TransaksiPage";
import ProductForm from "./pages/adminpages/menuProduk/ProductForm";
import ProductEdit from "./pages/adminpages/menuProduk/ProductEdit";
import LoginPage from "./pages/LoginPage";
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
          <Route path="add-product" element={<ProductForm />} />
          <Route path="edit-product/:id" element={<ProductEdit />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="kategori" element={<KategoriPage />} />
          <Route path="produk" element={<ProdukPage />} />
          <Route path="transaksi" element={<TransaksiPage />} />
        </Route>
      </Routes>
    </>
  );
}
