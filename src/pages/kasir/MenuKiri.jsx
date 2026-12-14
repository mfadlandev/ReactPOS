import CardProduk from "../../components/CardProduk";
import Navbar from "../../components/Navbar";
import Search from "../../components/Search";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "../../context/ProductContext";
import { useAuth } from "../../context/AuthContext";
import { useMemo, useState } from "react";

export default function MenuKiri() {
  const {
    products,
    pagination,
    getCategories,
    productParams,
    setProductParams,
  } = useProducts();

  const { user } = useAuth();

  // Mengambil nama role dari user yang sedang login
  const roleName = user?.role;

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [active, setActive] = useState("Semua Produk");

  // Menghilangkan kategori dengan nama sama khusus admin pusat
  const filteredCategories = useMemo(() => {
    if (!categories) return [];

    if (roleName === "admin_pusat") {
      const uniqueCategories = new Map();

      categories.forEach((item) => {
        const categoryName = item.category
          .trim()
          .toLowerCase();

        if (!uniqueCategories.has(categoryName)) {
          uniqueCategories.set(categoryName, item);
        }
      });

      return Array.from(uniqueCategories.values());
    }

    // Admin outlet dan karyawan tetap menampilkan kategori normal
    return categories;
  }, [categories, roleName]);

  // Mengatur kategori yang dipilih
  const handleCategory = (id, name) => {
    setCategory(id);
    setActive(name);

    setProductParams({
      ...productParams,
      page: 1,
      category_id: id,
    });
  };

  // Mengatur pencarian produk
  const handleSearch = (value) => {
    setSearch(value);

    setProductParams({
      ...productParams,
      page: 1,
      category_id: category,
      keyword: value,
    });
  };

  return (
    <>
      {/* Menu sebelah kiri */}
      <div className="w-full min-w-0 lg:flex-1 bg-white rounded-2xl sm:rounded-3xl lg:min-h-screen shadow-xl border border-black/30 p-3 sm:p-5 flex flex-col">
        {/* Navbar kategori */}
        <div className="flex flex-nowrap md:flex-wrap gap-2 overflow-x-auto md:overflow-visible rounded-2xl sm:rounded-3xl shadow-xl border border-black/20 p-2.5 sm:p-3 shrink-0 *:shrink-0">
          <Navbar
            active={active === "Semua Produk"}
            onClick={() =>
              handleCategory("", "Semua Produk")
            }
          >
            Semua Produk
          </Navbar>

          {filteredCategories.map((item) => (
            <Navbar
              key={item.category_id}
              active={active === item.category}
              onClick={() =>
                handleCategory(
                  item.category_id,
                  item.category
                )
              }
            >
              {item.category}
            </Navbar>
          ))}
        </div>

        {/* Search produk */}
        <Search
          search={search}
          setSearch={handleSearch}
        />

        {/* Daftar produk */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(max(9rem,calc((100%-3rem)/4)),1fr))] mt-4 sm:mt-5 gap-4 md:max-h-[64vw] md:overflow-y-auto md:overscroll-contain md:pr-1 lg:max-h-none lg:overflow-visible lg:pr-0">
          {products.map((item) => (
            <CardProduk
              key={item.product_id ?? item.id}
              p={item}
            />
          ))}
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-auto pt-6 text-sm sm:text-base">
          <button
            disabled={pagination?.current_page <= 1}
            onClick={() =>
              setProductParams({
                ...productParams,
                page: productParams.page - 1,
              })
            }
            className="px-4 py-2.5 rounded-lg bg-gray-200 disabled:opacity-50"
          >
            Sebelumnya
          </button>

          <span>
            Halaman {pagination?.current_page} dari{" "}
            {pagination?.last_page}
          </span>

          <button
            disabled={
              pagination?.current_page >=
              pagination?.last_page
            }
            onClick={() =>
              setProductParams({
                ...productParams,
                page: productParams.page + 1,
              })
            }
            className="px-4 py-2.5 rounded-lg bg-black text-white disabled:opacity-50"
          >
            Selanjutnya
          </button>
        </div>
      </div>
    </>
  );
}