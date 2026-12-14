function generateOutletColor(outletId) {
  const id = Number(outletId) || 1;

  // Golden angle agar warna antar-outlet tersebar
  const hue = (id * 137.508) % 360;

  return {
    backgroundColor: `hsl(${hue}, 75%, 94%)`,
    color: `hsl(${hue}, 65%, 35%)`,
  };
}

export default function ColorOutlet({ name, outletId }) {
  if (!name) {
    return <span className="text-gray-400">-</span>;
  }

  const colors = generateOutletColor(outletId);

  return (
    <span
      className="inline-flex whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold"
      style={colors}
    >
      {name}
    </span>
  );
}
