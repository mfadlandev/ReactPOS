import { createContext, useContext, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

const OutletContext = createContext();

export const OutletProvider = ({ children }) => {
  const queryClient = useQueryClient();

  const [outletParams, setOutletParams] = useState({
    keyword: "",
  });

  // Mengambil semua data outlet
  const getOutlets = async () => {
    const response = await apiClient.get("/outlets");
    return response.data.data;
  };

  const {
    data: outlets = [],
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ["outlets"],
    queryFn: getOutlets,
  });

  // Menambahkan outlet
  const addOutlet = async (data) => {
    const response = await apiClient.post("/outlets", data);

    await queryClient.invalidateQueries({
      queryKey: ["outlets"],
    });

    return response.data;
  };

  // Mengubah outlet
  const updateOutlet = async ({ id, data }) => {
    const response = await apiClient.put(`/outlets/${id}`, data);

    await queryClient.invalidateQueries({
      queryKey: ["outlets"],
    });

    return response.data;
  };

  // Menghapus outlet
  const deleteOutlet = useMutation({
    mutationFn: async (id) => {
      const response = await apiClient.delete(`/outlets/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["outlets"],
      });
    },
  });

  // Mengambil detail outlet berdasarkan ID
  const getOutletById = async (id) => {
    const response = await apiClient.get(`/outlets/${id}`);
    return response.data.data;
  };

  return (
    <OutletContext.Provider
      value={{
        outlets,
        isLoading,
        isError,
        isFetching,
        outletParams,
        setOutletParams,
        getOutlets,
        getOutletById,
        addOutlet,
        updateOutlet,
        deleteOutlet,
      }}
    >
      {children}
    </OutletContext.Provider>
  );
};

export const useOutlets = () => useContext(OutletContext);
