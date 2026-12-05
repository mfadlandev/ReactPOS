import { useState } from "react";
import MenuPelanggan from "../../components/MenuPelanggan";
import Cart from "../../components/Cart";
import Detail from "../../components/Detail";
import ButtonOrder from "../../components/ButtonOrder";
import VoucherInput from "../../components/VoucherInput";

export default function MenuKanan() {
  const [tipe, setTipe] = useState("Dine In");
  return (
    <>
      <div className="bg-white w-2xl rounded-3xl min-h-screen flex flex-col p-5 shadow-xl border border-black/30">

        <MenuPelanggan tipe={tipe} setTipe={setTipe} />

        {/* <TipeOrder tipe={tipe} setTipe={setTipe} /> */}

        <Cart />

        <VoucherInput />

        <Detail />

        <ButtonOrder />
      </div>
    </>
  );
}
