export default function SearchFilter({
  keyword,
  onKeywordChange,
  placeholder = "Cari data...",
  filters = [],
  onReset,
  children,
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-3">
        {onKeywordChange && (
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        )}

        {filters.map((filter) => (
          <select
            key={filter.key}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            className="min-w-0 lg:min-w-40 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="">{filter.placeholder}</option>

            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}

        {children}

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
