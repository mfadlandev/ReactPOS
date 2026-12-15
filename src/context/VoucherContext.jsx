import { createContext, useContext, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

const VoucherContext = createContext();

export function VoucherProvider({ children }) {
  const queryClient = useQueryClient();

  const [voucherParams, setVoucherParams] = useState({
    page: 1,
    limit: 8,
    keyword: "",
  });

  // Ambil daftar voucher
  const {
    data: voucherResponse,
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["vouchers", voucherParams],
    queryFn: async () => {
      const response = await apiClient.get("/vouchers", {
        params: voucherParams,
      });

      return response.data;
    },
    placeholderData: (previousData) => previousData,
  });

  // Tambah voucher
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await apiClient.post("/vouchers", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vouchers"] });
    },
  });

  // Update voucher
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await apiClient.put(`/vouchers/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vouchers"] });
    },
  });

  // Hapus voucher
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await apiClient.delete(`/vouchers/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vouchers"] });
    },
  });

  const vouchers = voucherResponse?.data ?? [];
  const pagination = voucherResponse ?? {};

  return (
    <VoucherContext.Provider
      value={{
        vouchers,
        pagination,
        voucherParams,
        setVoucherParams,
        isLoading,
        isError,
        isFetching,

        createVoucher: createMutation.mutateAsync,
        updateVoucher: updateMutation.mutateAsync,
        deleteVoucher: deleteMutation.mutateAsync,

        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
      }}
    >
      {children}
    </VoucherContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useVouchers() {
  return useContext(VoucherContext);
}
