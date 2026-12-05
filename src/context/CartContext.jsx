import { createContext, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext();

export default function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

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
        tambahCart,
        kurangCart,
        ubahJumlah,
        hapusCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
