import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDashboard } from "../../context/DashboardContext";
import { useAuth } from "../../context/AuthContext";

// Generate warna outlet otomatis berdasarkan ID
const generateOutletColor = (outletId, light = false) => {
  const id = Number(outletId) || 1;
  const hue = (id * 137.508) % 360;

  return light
    ? {
        backgroundColor: `hsl(${hue}, 75%, 94%)`,
        color: `hsl(${hue}, 65%, 35%)`,
      }
    : {
        backgroundColor: `hsl(${hue}, 65%, 50%)`,
      };
};

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

const getToday = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const getFirstDayOfYear = () => `${new Date().getFullYear()}-01-01`;

export default function AdminDashboard() {
  const { getDashboardSummary } = useDashboard();
  const { user } = useAuth();

  const roleName = user?.role?.name ?? user?.role;
  const isAdminPusat = roleName === "admin_pusat";

  const [startDate, setStartDate] = useState(getFirstDayOfYear());
  const [endDate, setEndDate] = useState(getToday());
  const [selectedOutlet, setSelectedOutlet] = useState("");

  const {
    data: dashboard,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["dashboard-summary", startDate, endDate, selectedOutlet],
    queryFn: () =>
      getDashboardSummary({
        start_date: startDate,
        end_date: endDate,
        outlet_id: selectedOutlet,
      }),
    enabled: Boolean(startDate && endDate && startDate <= endDate),
  });

  const summary = dashboard?.summary;
  const outlets = dashboard?.outlets ?? [];
  const months = dashboard?.months ?? [];
  const salesByOutlet = dashboard?.sales_by_outlet ?? [];
  const recentTransactions = dashboard?.recent_transactions ?? [];

  const maxSales = Math.max(
    1,
    ...salesByOutlet.flatMap((outlet) => outlet.monthly_sales.map(Number)),
  );

  const summaryCards = [
    {
      title: "Total Penjualan",
      value: formatRupiah(summary?.total_sales),
      description: "Total penjualan sesuai periode",
    },
    {
      title: "Total Transaksi",
      value: summary?.total_transactions ?? 0,
      description: "Jumlah transaksi sesuai periode",
    },
    {
      title: "Total Produk",
      value: summary?.total_products ?? 0,
      description: "Produk terdaftar pada outlet",
    },
  ];

  if (startDate > endDate) {
    return (
      <div className="bg-red-50 text-red-600 rounded-xl p-5">
        Tanggal awal tidak boleh melebihi tanggal akhir.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-20 text-center text-gray-500">Memuat dashboard...</div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-50 text-red-600 rounded-xl p-5">
        Gagal mengambil data dashboard.
        <p className="text-sm mt-1">
          {error?.response?.data?.message ?? error?.message}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-sm text-gray-400 mt-1">
          Ringkasan aktivitas POS Multi Outlet
        </p>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition"
          >
            <p className="text-sm font-medium text-gray-500">{card.title}</p>

            <h3 className="text-2xl font-extrabold text-gray-800 mt-4">
              {card.value}
            </h3>

            <p className="text-xs text-gray-400 mt-2">{card.description}</p>
          </div>
        ))}
      </div>

      {/* SALES PERFORMANCE */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        {/* CHART HEADER */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-8">
          <div>
            <h3 className="font-bold text-gray-800">
              Performa Penjualan Outlet
            </h3>

            <p className="text-sm text-gray-400 mt-1">
              Perbandingan omzet berdasarkan outlet
            </p>
          </div>

          {/* FILTER */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* FILTER OUTLET: ADMIN PUSAT */}
            {isAdminPusat && (
              <select
                value={selectedOutlet}
                onChange={(e) => setSelectedOutlet(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500"
              >
                <option value="">Semua Outlet</option>

                {outlets.map((outlet) => (
                  <option key={outlet.id} value={outlet.id}>
                    {outlet.name}
                  </option>
                ))}
              </select>
            )}

            {/* FILTER TANGGAL */}
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="min-w-0 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />

              <span className="text-gray-400 text-sm">-</span>

              <input
                type="date"
                value={endDate}
                min={startDate}
                max={getToday()}
                onChange={(e) => setEndDate(e.target.value)}
                className="min-w-0 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* LEGEND */}
        <div className="flex flex-wrap gap-5 mb-8">
          {salesByOutlet.map((outlet) => (
            <div key={outlet.outlet_id} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-sm"
                style={generateOutletColor(outlet.outlet_id)}
              />

              <span className="text-sm text-gray-600">
                {outlet.outlet_name}
              </span>
            </div>
          ))}
        </div>

        {/* CHART */}
        {salesByOutlet.length > 0 && months.length > 0 ? (
          <div className="overflow-x-auto">
            <div className="min-w-162.5">
              {/* Y AXIS + BARS */}
              <div className="flex h-64">
                {/* Y AXIS */}
                <div className="flex flex-col justify-between text-xs text-gray-500 pr-3 pb-7">
                  {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
                    <span key={ratio} className="whitespace-nowrap">
                      {formatRupiah(maxSales * ratio)}
                    </span>
                  ))}
                </div>

                {/* BAR AREA */}
                <div className="flex-1 flex items-end border-b border-gray-200">
                  {months.map((month, monthIndex) => (
                    <div
                      key={`${month.year}-${month.month}`}
                      className="flex-1 h-full flex flex-col justify-end items-center"
                    >
                      <div className="flex items-end justify-center gap-1 w-full flex-1">
                        {salesByOutlet.map((outlet) => {
                          const value = Number(
                            outlet.monthly_sales[monthIndex] ?? 0,
                          );

                          const height = (value / maxSales) * 100;

                          return (
                            <div
                              key={outlet.outlet_id}
                              className="flex-1 max-w-7 h-full flex items-end"
                            >
                              <div
                                className="w-full rounded-t-md cursor-pointer transition-all duration-200 hover:opacity-75 hover:scale-x-110"
                                style={{
                                  ...generateOutletColor(outlet.outlet_id),
                                  height: `${height}%`,
                                  minHeight: value > 0 ? "3px" : "0",
                                }}
                                title={`${outlet.outlet_name}\n${month.label}\nPendapatan: ${formatRupiah(value)}`}
                              />
                            </div>
                          );
                        })}
                      </div>

                      <span className="text-xs text-gray-500 mt-3 mb-2 whitespace-nowrap">
                        {month.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center text-gray-400 text-sm">
            Belum ada data penjualan pada periode ini.
          </div>
        )}

        {isFetching && (
          <p className="text-xs text-indigo-500 mt-4">Memperbarui data...</p>
        )}
      </div>

      {/* RECENT TRANSACTIONS */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6">
          <h3 className="font-bold text-gray-800">Transaksi Terbaru</h3>

          <p className="text-sm text-gray-400 mt-1">
            Lima transaksi terakhir sesuai periode
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="px-6 py-4 font-medium">Invoice</th>
                <th className="px-6 py-4 font-medium">Kasir</th>

                {isAdminPusat && (
                  <th className="px-6 py-4 font-medium">Outlet</th>
                )}

                <th className="px-6 py-4 font-medium">Total</th>
                <th className="px-6 py-4 font-medium">Pembayaran</th>
                <th className="px-6 py-4 font-medium">Tanggal</th>
              </tr>
            </thead>

            <tbody>
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => {
                  const paymentMethod =
                    transaction.payment_method?.toLowerCase();

                  return (
                    <tr
                      key={transaction.transaction_id}
                      className="border-t border-gray-100 hover:bg-gray-50 transition"
                    >
                      <td className="px-6 py-4 font-semibold text-gray-700 whitespace-nowrap">
                        {transaction.invoice_number ?? "-"}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {transaction.cashier ?? "-"}
                      </td>

                      {isAdminPusat && (
                        <td className="px-6 py-4">
                          <span
                            className="inline-flex whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold"
                            style={generateOutletColor(
                              transaction.outlet_id,
                              true,
                            )}
                          >
                            {transaction.outlet_name ?? "-"}
                          </span>
                        </td>
                      )}

                      <td className="px-6 py-4 font-semibold text-gray-800 whitespace-nowrap">
                        {formatRupiah(transaction.total)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold ${
                            paymentMethod === "qris"
                              ? "bg-purple-50 text-purple-600"
                              : paymentMethod === "cash"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {transaction.payment_method?.toUpperCase() ?? "-"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                        {transaction.created_at
                          ? new Date(transaction.created_at).toLocaleString(
                              "id-ID",
                            )
                          : "-"}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={isAdminPusat ? 6 : 5}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    Belum ada transaksi pada periode ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
