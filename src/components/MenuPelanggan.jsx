import { useState } from "react";
import TipeOrder from "./TipeOrder";

export default function MenuPelanggan({ tipe, setTipe }) {
  const [edit, setEdit] = useState(true);
  const [nama, setNama] = useState("");

  return (
    <div className="rounded-3xl shadow-xl border border-black/20 p-4 mb-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold">{nama || "Nama Pelanggan"}</p>
          <span>{tipe}</span>
          <p className="text-xs text-gray-400">Order Number: 2</p>
        </div>

        <button
          onClick={() => setEdit(!edit)}
          className="text-sm font-bold underline cursor-pointer"
        >
          {edit ? "Tutup" : "Ubah"}
        </button>
      </div>

      {edit && (
        <div className="flex gap-3 mt-3">
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={nama}
              placeholder="Nama pelanggan"
              onChange={(e) => setNama(e.target.value)}
              className="w-full bg-gray-50 border border-black/20 rounded-2xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <div className="flex-1 min-w-0">
            <TipeOrder tipe={tipe} setTipe={setTipe} />
          </div>
        </div>
      )}
    </div>
  );
}
