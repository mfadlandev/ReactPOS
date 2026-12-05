import { createContext, useContext, useCallback } from "react";
import apiClient from "../utils/apiClient";

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const getDashboardSummary = useCallback(async (params = {}) => {
    const response = await apiClient.get("/dashboard/summary", {
      params: {
        start_date: params.start_date,
        end_date: params.end_date,
        outlet_id: params.outlet_id || "",
      },
    });

    return response.data;
  }, []);

  return (
    <DashboardContext.Provider value={{ getDashboardSummary }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);

  if (!context) {
    throw new Error("useDashboard harus digunakan di dalam DashboardProvider");
  }

  return context;
}
