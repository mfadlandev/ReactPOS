import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function CardProduk({ p }) {
  const { tambahCart } = useContext(CartContext);

  function formatRupiah(harga) {
    return Number(harga).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });
  }

  return (
    <button
      onClick={() => tambahCart(p)}
      className="w-full min-w-0 text-left rounded-2xl border border-black/20 p-2 sm:p-3 shadow-sm hover:bg-gray-100 active:scale-[0.98] transition cursor-pointer"
    >
      {/* Gambar Produk */}
      <div className="w-full aspect-4/3 rounded-xl bg-gray-100 overflow-hidden mb-2">
        <img
          src={p.img_url}
          alt={p.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Nama Produk */}
      <p className="text-xs sm:text-sm font-bold truncate">{p.name}</p>

      {/* Kategori dan Stok */}
      <div className="flex flex-wrap gap-1 mt-2">
        <span className="text-[10px] sm:text-xs border border-black/20 rounded-full px-2 py-1 truncate max-w-full">
          {p.category?.category ?? p.category?.name ?? "Tanpa Kategori"}
        </span>

        <span className="text-[10px] sm:text-xs border border-black/20 rounded-full px-2 py-1">
          Stok {p.stock}
        </span>
      </div>

      {/* Harga */}
      <p className="font-bold text-xs sm:text-sm mt-2 truncate">
        {formatRupiah(p.price)}
      </p>
    </button>
  );
}
