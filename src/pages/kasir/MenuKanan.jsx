import { useState } from "react";
import MenuPelanggan from "../../components/MenuPelanggan";
import Cart from "../../components/Cart";
import Detail from "../../components/Detail";
import ButtonOrder from "../../components/ButtonOrder";
import VoucherInput from "../../components/VoucherInput";

export default function MenuKanan() {
  const [nama, setNama] = useState("");
  const [tipe, setTipe] = useState("Dine In");
  return (
    <>
      <div className="bg-white flex flex-col shadow-xl border border-black/30 rounded-2xl sm:rounded-3xl p-4 sm:p-5 w-full lg:w-[38%] lg:min-w-85 lg:max-w-120 lg:shrink-0 lg:min-h-screen">
        <MenuPelanggan
          nama={nama}
          setNama={setNama}
          tipe={tipe}
          setTipe={setTipe}
        />

        <Cart />

        <VoucherInput />

        <Detail />

        <ButtonOrder nama={nama} tipe={tipe} />
      </div>
    </>
  );
}
