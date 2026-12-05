import { createContext, useContext } from "react";
import { useState } from "react";
import api from "../utils/apiClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const AccountContext = createContext();

export function AccountProvider({ children }) {
  const queryClient = useQueryClient();

  const [accountParams, setAccountParams] = useState({
    page: 1,
    limit: 8,
    keyword: "",
    role_id: "",
    outlet_id: "",
  });

  // Mengambil daftar akun
  const getAccounts = async () => {
    const response = await api.get("/accounts", {
      params: accountParams,
    });

    return response.data;
  };

  // Mengambil detail akun
  const getAccountById = async (id) => {
    const response = await api.get(`/accounts/${id}`);
    return response.data.data;
  };

  const getRoles = async () => {
    const response = await api.get("/roles");
    return response.data.data ?? response.data;
  };

  // Menambahkan akun
  const addAccount = async (data) => {
    const response = await api.post("/accounts", data);
    await queryClient.invalidateQueries({
      queryKey: ["accounts"],
    });

    return response.data;
  };

  // Mengubah akun
  const updateAccount = async ({ id, data }) => {
    const response = await api.put(`/accounts/${id}`, data);

    await queryClient.invalidateQueries({
      queryKey: ["accounts"],
    });

    return response.data;
  };

  // Menghapus akun
  const deleteAccountMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/accounts/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["accounts"],
      });
    },
  });

  const deleteAccount = (id) => {
    return deleteAccountMutation.mutateAsync(id);
  };

  return (
    <AccountContext.Provider
      value={{
        accountParams,
        setAccountParams,
        getAccounts,
        getAccountById,
        addAccount,
        updateAccount,
        deleteAccount,
        getRoles,
        isDeleting: deleteAccountMutation.isPending,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccounts() {
  const context = useContext(AccountContext);

  if (!context) {
    throw new Error("useAccounts harus digunakan di dalam AccountProvider");
  }

  return context;
}
