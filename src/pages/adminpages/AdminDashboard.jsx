
const summaryCards = [
  {
    title: "Total Penjualan",
    value: "Rp 12.450.000",
    description: "+12.5% dari bulan lalu",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Total Transaksi",
    value: "348",
    description: "Transaksi bulan ini",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    title: "Total Produk",
    value: "126",
    description: "Produk terdaftar",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

const salesData = [
  { month: "Jan", value: 40 },
  { month: "Feb", value: 65 },
  { month: "Mar", value: 45 },
  { month: "Apr", value: 80 },
  { month: "Mei", value: 55 },
  { month: "Jun", value: 90 },
  { month: "Jul", value: 70 },
  { month: "Agu", value: 85 },
  { month: "Sep", value: 60 },
  { month: "Okt", value: 75 },
  { month: "Nov", value: 95 },
  { month: "Des", value: 100 },
];

const recentTransactions = [
  {
    id: "TRX-001",
    cashier: "Andi",
    total: "Rp 125.000",
    status: "Selesai",
  },
  {
    id: "TRX-002",
    cashier: "Budi",
    total: "Rp 85.000",
    status: "Selesai",
  },
  {
    id: "TRX-003",
    cashier: "Sinta",
    total: "Rp 210.000",
    status: "Pending",
  },
  {
    id: "TRX-004",
    cashier: "Dewi",
    total: "Rp 65.000",
    status: "Selesai",
  },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Judul Dashboard */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Dashboard
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Ringkasan aktivitas POS Multi Outlet
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {summaryCards.map((card, index) => (
          <div
            key={index}
            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <div
                className={`${card.bg} ${card.color} rounded-xl px-3 py-2 text-xs font-bold`}
              >
                POS
              </div>
            </div>

            <h3 className="text-2xl font-extrabold text-gray-800 mt-4">
              {card.value}
            </h3>

            <p className="text-xs text-gray-400 mt-2">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      {/* Grafik */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Grafik Penjualan */}
        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-gray-800">
                Grafik Penjualan
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                Penjualan sepanjang tahun
              </p>
            </div>

            <select className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none">
              <option>2026</option>
              <option>2025</option>
            </select>
          </div>

          <div className="flex items-end gap-3 h-64 border-b border-gray-100 pb-2">
            {salesData.map((item) => (
              <div
                key={item.month}
                className="flex-1 flex flex-col items-center justify-end h-full gap-2"
              >
                <div
                  className="w-full max-w-10 bg-blue-500 hover:bg-blue-600 rounded-t-lg transition"
                  style={{ height: `${item.value}%` }}
                  title={`${item.month}: ${item.value}%`}
                />

                <span className="text-xs text-gray-400">
                  {item.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Statistik Transaksi */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Status Transaksi
          </h3>

          <p className="text-sm text-gray-400 mt-1">
            Ringkasan transaksi bulan ini
          </p>

          <div className="flex flex-col gap-5 mt-8">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Selesai</span>
                <span className="font-semibold text-gray-800">
                  280
                </span>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-green-500 h-3 rounded-full w-[80%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Pending</span>
                <span className="font-semibold text-gray-800">
                  48
                </span>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-yellow-400 h-3 rounded-full w-[14%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Dibatalkan</span>
                <span className="font-semibold text-gray-800">
                  20
                </span>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-red-500 h-3 rounded-full w-[6%]" />
              </div>
            </div>
          </div>

          <div className="mt-8 bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-400">
              Total transaksi
            </p>
            <p className="text-2xl font-bold text-gray-800 mt-1">
              348
            </p>
          </div>
        </div>
      </div>

      {/* Transaksi Terbaru */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6">
          <h3 className="font-bold text-gray-800">
            Transaksi Terbaru
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Daftar transaksi terakhir
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-medium">
                  ID Transaksi
                </th>
                <th className="px-6 py-4 font-medium">
                  Kasir
                </th>
                <th className="px-6 py-4 font-medium">
                  Total
                </th>
                <th className="px-6 py-4 font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {recentTransactions.map((transaction) => (
                <tr
                  key={transaction.id}
                  className="border-t border-gray-100 hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4 font-semibold text-gray-700">
                    {transaction.id}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {transaction.cashier}
                  </td>

                  <td className="px-6 py-4 font-medium text-gray-800">
                    {transaction.total}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        transaction.status === "Selesai"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
