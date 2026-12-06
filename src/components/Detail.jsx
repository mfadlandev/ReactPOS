import { useContext } from "react";
import { CartContext } from "../context/CartContext";

export default function Detail() {
  const { cart, appliedVoucher, discountAmount } = useContext(CartContext);

  // Hitung subtotal
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.jumlah,
    0,
  );

  // Hitung total setelah diskon
  const total = Math.max(0, subtotal - discountAmount);

  // Format rupiah
  const formatRupiah = (angka) => {
    return Number(angka).toLocaleString("id-ID");
  };

  return (
    <div className="rounded-3xl shadow-xl border border-black/20 p-4 mt-4">
      <div className="flex justify-between text-sm text-gray-500">
        <span>Subtotal</span>
        <span>Rp. {formatRupiah(subtotal)}</span>
      </div>

      <div className="flex justify-between text-sm mt-1">
        <span className="text-gray-500">
          Diskon Voucher
          {appliedVoucher && (
            <span className="ml-1 text-green-600">({appliedVoucher.code})</span>
          )}
        </span>

        <span className="text-green-600 font-medium">
          - Rp. {formatRupiah(discountAmount)}
        </span>
      </div>

      <div className="flex justify-between items-center mt-2 pt-2 border-t border-black/10">
        <span className="font-bold">TOTAL</span>

        <span className="text-lg font-bold">Rp. {formatRupiah(total)}</span>
      </div>
    </div>
  );
}
