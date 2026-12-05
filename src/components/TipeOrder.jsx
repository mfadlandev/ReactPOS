export default function TipeOrder({ tipe, setTipe }) {
  return (
    <select
      value={tipe}
      onChange={(e) => setTipe(e.target.value)}
      className="w-full rounded-2xl shadow-sm border border-black/20 px-4 py-2.5 text-sm font-bold cursor-pointer bg-white"
    >
      <option value="Dine In">Dine In</option>
      <option value="Take Away">Take Away</option>
    </select>
  );
}
