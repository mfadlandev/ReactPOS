import { createContext, useContext, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

// Buat konteks
const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const queryClient = useQueryClient();

  // PARAMETER PAGINATION DAN FILTER
  const [productParams, setProductParams] = useState({
    page: 1,
    limit: 8,
    category_id: "",
    category_name: "",
    keyword: "",
    outlet_id: "",
  });

  // =========================
  // PRODUCT
  // =========================

  // GET PRODUCTS
  const getProducts = async ({
    page = 1,
    limit = 8,
    category_id = "",
    category_name = "",
    keyword = "",
    outlet_id = "",
  }) => {
    const res = await apiClient.get("/products", {
      params: {
        page,
        limit,
        category_id,
        category_name,
        keyword,
        outlet_id,
      },
    });

    return res.data;
  };

  // GET ALL PRODUCTS + PAGINATION
  const {
    data: productResponse,
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["products", productParams],
    queryFn: () => getProducts(productParams),
    placeholderData: (previousData) => previousData,
  });

  const products = productResponse?.data ?? [];
  const pagination = productResponse?.meta;

  // GET PRODUCT DETAIL
  const getProductById = async (id) => {
    const res = await apiClient.get(`/products/${id}`);
    return res.data.data;
  };

  // ADD PRODUCT
  const addProduct = async (formData) => {
    try {
      const response = await apiClient.post("/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response;
    } catch (error) {
      console.log("Gagal saat menambahkan produk");
      throw error;
    }
  };

  // UPDATE PRODUCT
  const updateProduct = async (id, formData) => {
    try {
      const response = await apiClient.post(
        `/products/${id}?_method=PUT`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response;
    } catch (error) {
      console.log("Gagal saat update produk");
      throw error;
    }
  };

  // DELETE PRODUCT
  const deleteProduct = useMutation({
    mutationFn: async (id) => {
      return await apiClient.delete(`/products/${id}`);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });

  // =========================
  // CATEGORY
  // =========================

  // GET CATEGORIES
  const getCategories = async () => {
    const res = await apiClient.get("/categories");

    // Jika response Laravel berbentuk { data: [...] }
    // maka ambil array di dalam data.
    return res.data.data ?? res.data;
  };

  // ADD CATEGORY
  const addCategory = async (formData) => {
    try {
      const response = await apiClient.post("/categories", formData);

      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response;
    } catch (error) {
      console.log("Gagal saat menambahkan kategori");
      throw error;
    }
  };

  // UPDATE CATEGORY
  const updateCategory = async (id, formData) => {
    try {
      const response = await apiClient.put(`/categories/${id}`, formData);

      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response;
    } catch (error) {
      console.log("ERROR UPDATE PRODUK:", error.response?.data);
      throw error;
    }
  };

  // DELETE CATEGORY
  const deleteCategory = async (id) => {
    try {
      const response = await apiClient.delete(`/categories/${id}`);

      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response;
    } catch (error) {
      console.log("Gagal saat menghapus kategori");
      throw error;
    }
  };

  // =========================
  // OUTLET & USER
  // =========================

  // GET OUTLETS
  const getOutlets = async () => {
    const response = await apiClient.get("/outlets");
    return response.data.data ?? response.data;
  };

  // GET CURRENT USER
  const getCurrentUser = async () => {
    const response = await apiClient.get("/user");
    return response.data;
  };

  return (
    <ProductContext.Provider
      value={{
        // PRODUCT
        products,
        pagination,
        isLoading,
        isError,
        isFetching,
        productParams,
        setProductParams,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct,

        // CATEGORY
        getCategories,
        addCategory,
        updateCategory,
        deleteCategory,

        // OUTLET & USER
        getOutlets,
        getCurrentUser,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useProducts = () => useContext(ProductContext);
