export default function Receipt({
  transaction,
  cart = [],
  subtotal,
  discountAmount,
  total,
  nama,
  tipe,
  paymentMethod,
  paidAmount,
  change,
}) {
  const formatRupiah = (value) => Number(value || 0).toLocaleString("id-ID");

  return (
    <div
      id="receipt-print"
      className="hidden print:fixed print:left-0 print:top-0 print:block print:w-[54mm] print:bg-white print:p-0"
    >
      <div className="w-full bg-white p-2 font-mono text-[10px] leading-relaxed text-black">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-sm font-bold">POS MULTI OUTLET</h2>
          <p>Alamat Outlet</p>
          <p>Nomor Telepon Outlet</p>
        </div>

        <div className="my-2 border-t border-dashed border-black" />

        {/* Informasi transaksi */}
        <div className="space-y-0.5">
          <p>No: {transaction?.invoice_number || "-"}</p>

          <p>Tanggal: {new Date().toLocaleString("id-ID")}</p>

          <p>Kasir: {transaction?.user?.name || "-"}</p>
          <p>Pelanggan: {nama || "Umum"}</p>
          <p>Pesanan: {tipe}</p>
        </div>

        <div className="my-2 border-t border-dashed border-black" />

        {/* Daftar produk */}
        <div className="space-y-2">
          {cart.map((item) => (
            <div key={item.id}>
              <p className="wrap-break font-bold">{item.name}</p>

              <div className="flex justify-between gap-2">
                <span>
                  {item.jumlah} x {formatRupiah(item.price)}
                </span>

                <span className="shrink-0">
                  {formatRupiah(item.jumlah * item.price)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="my-2 border-t border-dashed border-black" />

        {/* Ringkasan pembayaran */}
        <div className="space-y-1">
          <div className="flex justify-between gap-2">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal)}</span>
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between gap-2">
              <span>Diskon</span>
              <span>-{formatRupiah(discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between gap-2 text-xs font-bold">
            <span>TOTAL</span>
            <span>{formatRupiah(total)}</span>
          </div>
        </div>

        <div className="my-2 border-t border-dashed border-black" />

        {/* Pembayaran */}
        <div className="space-y-1">
          <div className="flex justify-between gap-2">
            <span>Metode</span>
            <span>{paymentMethod?.toUpperCase()}</span>
          </div>

          {paymentMethod === "cash" && (
            <>
              <div className="flex justify-between gap-2">
                <span>Tunai</span>
                <span>{formatRupiah(paidAmount)}</span>
              </div>

              <div className="flex justify-between gap-2">
                <span>Kembalian</span>
                <span>{formatRupiah(change)}</span>
              </div>
            </>
          )}
        </div>

        <div className="my-2 border-t border-dashed border-black" />

        {/* Footer */}
        <div className="text-center font-bold">
          <p>TERIMA KASIH</p>
          <p>SELAMAT BERBELANJA</p>
        </div>

        <div className="mt-3 text-center text-[9px]">
          <p>Barang yang sudah dibeli</p>
          <p>tidak dapat dikembalikan.</p>
        </div>
      </div>
    </div>
  );
}
