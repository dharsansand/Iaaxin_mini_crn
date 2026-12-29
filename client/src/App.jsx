import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./pages/Login";
import MainLayout from "./components/MainLayout";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Companies from "./pages/Companies";
import Tasks from "./pages/Tasks";
import User from "./pages/user";
import theme from "./theme";
import { CssBaseline, ThemeProvider } from "@mui/material";

const queryClient = new QueryClient();

const hasAuthSession = () =>
  Boolean(
    localStorage.getItem("accessToken") || localStorage.getItem("refreshToken"),
  );

const ProtectedRoute = ({ children }) => {
  return hasAuthSession() ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  return hasAuthSession() ? <Navigate to="/dashboard" replace /> : children;
};

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ToastContainer position="top-right" autoClose={3000} />
          <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/companies" element={<Companies />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/user" element={<User />} />
            </Route>

            <Route
              path="*"
              element={
                <Navigate
                  to={hasAuthSession() ? "/dashboard" : "/login"}
                  replace
                />
              }
            />
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
