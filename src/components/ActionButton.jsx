import { useState } from "react";

export default function ActionButtons({
  onEdit,
  onDelete,
  deleteTitle = "Hapus Data?",
  deleteMessage = "Apakah kamu yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.",
  isDeleting = false,
  disabled = false,
}) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleConfirmDelete = async () => {
    try {
      await onDelete();
      setShowConfirm(false);
    } catch (error) {
      console.error("Gagal menghapus data:", error);
    }
  };

  return (
    <>
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled}
          className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-blue-50"
        >
          Edit
        </button>

        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          disabled={disabled || isDeleting}
          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-red-50"
        >
          Hapus
        </button>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                <span className="text-3xl">!</span>
              </div>
            </div>

            <div className="mb-6 text-center">
              <h2 className="text-xl font-bold text-gray-800">{deleteTitle}</h2>

              <p className="mt-2 text-sm text-gray-500">
                {typeof deleteMessage === "function"
                  ? deleteMessage()
                  : deleteMessage}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
