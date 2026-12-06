import { createContext, useState } from "react";
import apiClient from "../utils/apiClient";

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext();

export default function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [appliedVoucher, setAppliedVoucher] = useState(null);

  // Hitung subtotal berdasarkan isi keranjang terbaru
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.jumlah,
    0,
  );

  // Jika keranjang kosong atau tidak memenuhi minimal pembelian,
  // voucher otomatis dibatalkan.
  const voucherValid =
    appliedVoucher &&
    cart.length > 0 &&
    subtotal >= Number(appliedVoucher.min_purchase);

  const activeVoucher = voucherValid ? appliedVoucher : null;

  // Hitung diskon secara dinamis
  const discountAmount = (() => {
    if (!activeVoucher) return 0;

    if (activeVoucher.discount_type === "percentage") {
      let hasil = subtotal * (Number(activeVoucher.discount_value) / 100);

      if (activeVoucher.max_discount !== null) {
        hasil = Math.min(hasil, Number(activeVoucher.max_discount));
      }

      return Math.round(Math.min(hasil, subtotal));
    }

    return Math.round(Math.min(Number(activeVoucher.discount_value), subtotal));
  })();

  // Terapkan voucher melalui API
  const terapkanVoucher = async (code) => {
    const response = await apiClient.post("/vouchers/validate", {
      code,
      subtotal,
    });

    setAppliedVoucher(response.data.data.voucher);

    return response.data.message;
  };

  // Batalkan voucher
  const hapusVoucher = () => {
    setAppliedVoucher(null);
  };

  // Tambah produk
  const tambahCart = (produk) => {
    setCart((prevCart) => {
      const produkSudahAda = prevCart.find((item) => item.id === produk.id);

      if (produkSudahAda) {
        return prevCart.map((item) =>
          item.id === produk.id ? { ...item, jumlah: item.jumlah + 1 } : item,
        );
      }

      return [...prevCart, { ...produk, jumlah: 1 }];
    });
  };

  // Kurangi jumlah produk
  const kurangCart = (id) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === id ? { ...item, jumlah: item.jumlah - 1 } : item,
        )
        .filter((item) => item.jumlah > 0),
    );
  };

  // Ubah jumlah melalui input
  const ubahJumlah = (id, jumlah) => {
    const nilai = Number(jumlah);

    if (!Number.isInteger(nilai) || nilai < 1) return;

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, jumlah: nilai } : item,
      ),
    );
  };

  // Hapus satu produk
  const hapusCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  // Hapus semua produk
  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        subtotal,
        appliedVoucher: activeVoucher,
        tambahCart,
        kurangCart,
        ubahJumlah,
        hapusCart,
        clearCart,
        discountAmount,
        terapkanVoucher,
        hapusVoucher,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
