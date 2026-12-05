import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function Cart() {
  const { cart, tambahCart, kurangCart, ubahJumlah, hapusCart, clearCart } =
    useContext(CartContext);

  return (
    <div className="flex-1 h-screen max-h-screen rounded-3xl shadow-xl border border-black/20 p-4 overflow-y-auto">
      <div className="max-h-40">
        <div className="flex items-end justify-end px-4 mb-3 shrink-0">
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm font-semibold text-red-500 hover:text-red-700"
            >
              Clear Keranjang
            </button>
          )}
        </div>
        {cart.length > 0 ? (
          cart.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-1 py-2.5 border-b border-black/10 last:border-none"
            >
              {/* Nama dan harga */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{item.name}</p>

                <p className="text-xs text-gray-400">
                  Rp {Number(item.price).toLocaleString("id-ID")}
                </p>
              </div>

              {/* Qty */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => kurangCart(item.id)}
                  className="w-7 h-7 rounded-full border border-black/20 hover:bg-gray-200 font-bold"
                >
                  -
                </button>

                <input
                  type="number"
                  min="1"
                  value={item.jumlah}
                  onChange={(e) => ubahJumlah(item.id, e.target.value)}
                  className="w-12 h-8 text-center font-bold border border-black/20 rounded-lg outline-none focus:border-blue-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />

                <button
                  onClick={() => tambahCart(item)}
                  className="w-7 h-7 rounded-full border border-black/20 hover:bg-gray-200 font-bold"
                >
                  +
                </button>
              </div>

              {/* Total */}
              <div className="text-right w-24 shrink-0">
                <p className="font-bold text-sm">
                  Rp {(item.price * item.jumlah).toLocaleString("id-ID")}
                </p>
              </div>

              {/* Hapus produk */}
              <button
                onClick={() => hapusCart(item.id)}
                title="Hapus produk"
                className="text-red-500 hover:text-red-700 text-lg shrink-0"
              >
                🗑
              </button>
            </div>
          ))
        ) : (
          <div className="h-full flex items-center justify-center py-16">
            <p className="text-sm text-gray-400">Belum ada item dipilih</p>
          </div>
        )}
      </div>
    </div>
  );
}
