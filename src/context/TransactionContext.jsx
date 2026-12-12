import { createContext, useContext, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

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
  // GET TRANSACTIONS
  // =========================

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
  const pagination = transactionResponse;

  const totalRevenue = Number(transactionResponse?.total_revenue ?? 0);
  const todayTransactions = Number(
    transactionResponse?.today_transactions ?? 0,
  );
  // =========================
  // GET TRANSACTION DETAIL
  // =========================

  const getTransactionById = async (id) => {
    const res = await apiClient.get(`/transactions/${id}`);
    return res.data.data;
  };

  // =========================
  // CEK STATUS PEMBAYARAN QRIS
  // =========================

  const usePaymentStatus = (transactionId) => {
    return useQuery({
      queryKey: ["paymentStatus", transactionId],
      queryFn: async () => {
        const data = await getTransactionById(transactionId);

        console.log("STATUS TRANSAKSI DARI DATABASE:", data);

        return data;
      },
      enabled: !!transactionId,
      refetchInterval: (query) => {
        const data = query.state.data;

        const status =
          data?.status ?? data?.transaction_status ?? data?.payment_status;

        if (
          ["settlement", "expire", "deny", "cancel", "refund"].includes(
            status?.toLowerCase(),
          )
        ) {
          return false;
        }

        return 3000;
      },
      refetchIntervalInBackground: true,
    });
  };

  // =========================
  // ADD TRANSACTION
  // =========================

  const addTransaction = async (formData) => {
    try {
      const response = await apiClient.post("/transactions", formData);

      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      return response.data;
    } catch (error) {
      console.log("Gagal saat menambahkan transaksi");
      throw error;
    }
  };

  // =========================
  // DELETE TRANSACTION
  // =========================

  const deleteTransaction = useMutation({
    mutationFn: async (id) => {
      return await apiClient.delete(`/transactions/${id}`);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },
  });

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        pagination,
        isLoading,
        isError,
        isFetching,
        totalRevenue,
        todayTransactions,
        transactionParams,
        setTransactionParams,

        getTransactionById,
        addTransaction,
        deleteTransaction,
        usePaymentStatus,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTransactions = () => useContext(TransactionContext);
