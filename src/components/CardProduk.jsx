import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function CardProduk({ p }) {
  const { tambahCart } = useContext(CartContext);

  const isOutOfStock = Number(p.stock) <= 0;

  function formatRupiah(harga) {
    return Number(harga).toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    });
  }

  return (
    <button
      type="button"
      disabled={isOutOfStock}
      onClick={() => tambahCart(p)}
      className={`w-full min-w-0 text-left rounded-2xl border border-black/20 p-2 sm:p-3 shadow-sm transition ${
        isOutOfStock
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer hover:bg-gray-100 active:scale-[0.98]"
      }`}
    >
      {/* Gambar Produk */}
      <div className="relative w-full aspect-4/3 rounded-xl bg-gray-100 overflow-hidden mb-2">
        <img
          src={p.img_url}
          alt={p.name}
          className={`w-full h-full object-cover ${
            isOutOfStock ? "grayscale" : ""
          }`}
        />

        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      {/* Nama Produk */}
      <p className="text-xs sm:text-sm font-bold truncate">{p.name}</p>

      {/* Kategori dan Stok */}
      <div className="flex flex-wrap gap-1 mt-2">
        <span className="text-[10px] sm:text-xs border border-black/20 rounded-full px-2 py-1 truncate max-w-full">
          {p.category?.category ?? p.category?.name ?? "Tanpa Kategori"}
        </span>

        <span
          className={`text-[10px] sm:text-xs border rounded-full px-2 py-1 ${
            isOutOfStock
              ? "border-red-200 bg-red-50 text-red-600"
              : "border-black/20"
          }`}
        >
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
