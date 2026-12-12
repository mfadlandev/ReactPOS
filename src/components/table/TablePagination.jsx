export default function TablePagination({
  pagination,
  onPageChange,
  isFetching = false,
  label = "data",
}) {
  const currentPage = pagination?.current_page ?? 1;
  const lastPage = pagination?.last_page ?? 1;

  return (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 p-5 sm:flex-row">
      <p className="text-sm text-gray-400">
        Menampilkan{" "}
        <span className="font-semibold text-gray-700">
          {pagination?.from ?? 0}
        </span>{" "}
        sampai{" "}
        <span className="font-semibold text-gray-700">
          {pagination?.to ?? 0}
        </span>{" "}
        dari{" "}
        <span className="font-semibold text-gray-700">
          {pagination?.total ?? 0}
        </span>{" "}
        {label}
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={currentPage <= 1 || isFetching}
          onClick={() => onPageChange(currentPage - 1)}
          className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sebelumnya
        </button>

        <span className="text-sm font-semibold text-gray-700">
          {currentPage} / {lastPage}
        </span>

        <button
          type="button"
          disabled={currentPage >= lastPage || isFetching}
          onClick={() => onPageChange(currentPage + 1)}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}
