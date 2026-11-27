import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";

import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./features/auth/AuthContext";
import { ThemeProvider } from "./features/theme/ThemeContext";
import { queryClient } from "./lib/queryClient";
import { SchoolBrandingProvider } from "./provider/SchoolBrandingProvider";


function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SchoolBrandingProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </SchoolBrandingProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;