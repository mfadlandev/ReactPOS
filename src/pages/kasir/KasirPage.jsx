import MenuKanan from "./MenuKanan";
import MenuKiri from "./MenuKiri";
import { useAuth } from "../../context/AuthContext";
import { Navigate } from "react-router-dom";

export default function KasirPage() {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" />;
  }
  return (
    <div className="w-full flex-1 min-w-0 flex flex-col lg:flex-row gap-4 lg:gap-3">
      <MenuKiri />
      <MenuKanan />
    </div>
  );
}