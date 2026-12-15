import ActionButtons from "../ActionButton";

export default function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  loading = false,
  isFetching = false,
  actions,
  emptyTitle = "Data tidak ditemukan",
  emptyDescription = "Belum ada data untuk ditampilkan.",
}) {
  const colSpan = columns.length + (actions ? 1 : 0);

  return (
    <div
      className={`overflow-x-auto transition ${isFetching ? "opacity-60" : ""}`}
    >
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-500">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-5 py-4 font-semibold ${
                  column.headerClassName ?? ""
                }`}
              >
                {column.label}
              </th>
            ))}

            {actions && (
              <th className="px-5 py-4 text-center font-semibold">Aksi</th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {loading ? (
            <tr>
              <td
                colSpan={colSpan}
                className="px-5 py-16 text-center text-gray-400"
              >
                Memuat data...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="px-5 py-16">
                <div className="text-center">
                  <h3 className="font-semibold text-gray-700">{emptyTitle}</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {emptyDescription}
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr key={item[rowKey]} className="transition hover:bg-gray-50">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-5 py-4 ${column.cellClassName ?? ""}`}
                  >
                    {column.render
                      ? column.render(item, index)
                      : item[column.key]}
                  </td>
                ))}

                {actions && (
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center">
                      {actions.render ? (
                        actions.render(item)
                      ) : (
                        <ActionButtons
                          onEdit={() => actions.onEdit?.(item)}
                          onDelete={() => actions.onDelete?.(item)}
                          isDeleting={
                            typeof actions.isDeleting === "function"
                              ? actions.isDeleting(item)
                              : actions.isDeleting
                          }
                          deleteTitle={actions.deleteTitle}
                          deleteMessage={
                            typeof actions.deleteMessage === "function"
                              ? actions.deleteMessage(item)
                              : actions.deleteMessage
                          }
                          disabled={actions.isDisabled?.(item) ?? false}
                        />
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
