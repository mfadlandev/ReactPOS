import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import CartProvider from "./context/CartContext.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { ProductProvider } from "./context/ProductContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { DashboardProvider } from "./context/DashboardContext";
import { CategoryProvider } from "./context/CategoryContext.jsx";
import { TransactionProvider } from "./context/TransactionContext";
import { OutletProvider } from "./context/OutletContext";
import { AccountProvider } from "./context/AccountContext";
import { VoucherProvider } from "./context/VoucherContext";

const queryClient = new QueryClient();
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <DashboardProvider>
          <AccountProvider>
            <AuthProvider>
              <ProductProvider>
                <VoucherProvider>
                  <TransactionProvider>
                    <CategoryProvider>
                      <CartProvider>
                        <OutletProvider>
                          <App />
                          <Toaster position="top-right" reverseOrder={false} />
                        </OutletProvider>
                      </CartProvider>
                    </CategoryProvider>
                  </TransactionProvider>
                </VoucherProvider>
              </ProductProvider>
            </AuthProvider>
          </AccountProvider>
        </DashboardProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
);
