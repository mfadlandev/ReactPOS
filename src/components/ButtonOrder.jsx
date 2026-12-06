import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext";
import OrderModal from "./OrderModal";
import { useTransactions } from "../context/TransactionContext";

export default function ButtonOrder({ nama, tipe }) {
  const { cart } = useContext(CartContext);
  const { addTransaction } = useTransactions();
  const [isOpen, setIsOpen] = useState(false);

  const handleOrder = async (orderData) => {
    try {
      const result = await addTransaction(orderData);
      return result;
    } catch (error) {
      throw error;
    }
  };

  return (
    <>
      <button
        disabled={cart.length === 0}
        onClick={() => setIsOpen(true)}
        className="mt-5 w-full rounded-3xl border border-black/20 py-3.5 font-bold shadow-xl transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Place Order
      </button>

      {isOpen && (
        <OrderModal
          onClose={() => setIsOpen(false)}
          nama={nama}
          tipe={tipe}
          onOrder={handleOrder}
        />
      )}
    </>
  );
}
