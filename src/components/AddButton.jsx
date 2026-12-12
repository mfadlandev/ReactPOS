export default function AddButton({ onClick, children = "Tambah Data" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"
    >
      <span className="text-lg">+</span>
      {children}
    </button>
  );
}
