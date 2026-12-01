import { createContext, useContext } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../utils/apiClient";

const CategoryContext = createContext(null);

export const CategoryProvider = ({ children }) => {
  const queryClient = useQueryClient();

  // GET ALL CATEGORIES
  const getCategories = async () => {
    const response = await apiClient.get("/categories");
    return response.data.data ?? response.data;
  };

  // GET CATEGORY DETAIL
  const getCategoryById = async (id) => {
    const response = await apiClient.get(`/categories/${id}`);
    return response.data.data ?? response.data;
  };

  // ADD CATEGORY
  const addCategoryMutation = useMutation({
    mutationFn: async (formData) => {
      return await apiClient.post("/categories", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // UPDATE CATEGORY
  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      return await apiClient.put(`/categories/${id}`, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["category"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // DELETE CATEGORY
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id) => {
      return await apiClient.delete(`/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return (
    <CategoryContext.Provider
      value={{
        getCategories,
        getCategoryById,
        addCategory: addCategoryMutation.mutateAsync,
        updateCategory: updateCategoryMutation.mutateAsync,
        deleteCategory: deleteCategoryMutation.mutateAsync,
        isAdding: addCategoryMutation.isPending,
        isUpdating: updateCategoryMutation.isPending,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCategories = () => useContext(CategoryContext);
