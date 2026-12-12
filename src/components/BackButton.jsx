import { Link } from "react-router-dom";

const BackButton = ({ to, label = "Kembali" }) => {
  return (
    <Link
      to={to}
      className="rounded-xl bg-gray-100 px-5 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-200"
    >
      ← {label}
    </Link>
  );
};

export default BackButton;
