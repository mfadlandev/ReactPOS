import { createContext, useContext, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

// Buat konteks
const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const queryClient = useQueryClient();

  // PARAMETER PAGINATION DAN FILTER
  const [transactionParams, setTransactionParams] = useState({
    page: 1,
    limit: 8,
    keyword: "",
    outlet_id: "",
    start_date: "",
    end_date: "",
  });

  // =========================
  // TRANSACTION
  // =========================

  // GET TRANSACTIONS
  const getTransactions = async ({
    page = 1,
    limit = 8,
    keyword = "",
    outlet_id = "",
    start_date = "",
    end_date = "",
  }) => {
    const res = await apiClient.get("/transactions", {
      params: {
        page,
        limit,
        keyword,
        outlet_id,
        start_date,
        end_date,
      },
    });

    return res.data;
  };

  // GET ALL TRANSACTIONS + PAGINATION
  const {
    data: transactionResponse,
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["transactions", transactionParams],
    queryFn: () => getTransactions(transactionParams),
    placeholderData: (previousData) => previousData,
  });

  const transactions = transactionResponse?.data ?? [];
  const pagination = transactionResponse?.meta;

  // GET TRANSACTION DETAIL
  const getTransactionById = async (id) => {
    const res = await apiClient.get(`/transactions/${id}`);
    return res.data.data;
  };

  // ADD TRANSACTION
  const addTransaction = async (formData) => {
    try {
      const response = await apiClient.post("/transactions", formData);

      // Refresh daftar transaksi
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });

      // Stok produk berubah setelah transaksi dibuat
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response;
    } catch (error) {
      console.log("Gagal saat menambahkan transaksi");
      throw error;
    }
  };

  // DELETE TRANSACTION
  const deleteTransaction = useMutation({
    mutationFn: async (id) => {
      return await apiClient.delete(`/transactions/${id}`);
    },

    onSuccess: () => {
      // Refresh daftar transaksi
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });

      // Stok produk dikembalikan oleh backend
      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });

  return (
    <TransactionContext.Provider
      value={{
        // TRANSACTION
        transactions,
        pagination,
        isLoading,
        isError,
        isFetching,

        // PARAMS
        transactionParams,
        setTransactionParams,

        // FUNCTIONS
        getTransactionById,
        addTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTransactions = () => useContext(TransactionContext);
