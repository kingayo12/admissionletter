import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import Layout from "./components/Layout";
import AuthForm from "./components/AuthForm";
import Dashboard from "./pages/Dashboard";
import AdmissionForm from "./pages/AdmissionForm";
import Records from "./pages/Records";
import History from "./pages/History";
import Settings from "./pages/Settings";

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to='/auth' />;
};

const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path='/auth' element={user ? <Navigate to='/' /> : <AuthForm />} />
      <Route
        path='/'
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path='admission' element={<AdmissionForm />} />
        <Route path='records' element={<Records />} />
        <Route path='history' element={<History />} />
        <Route path='settings' element={<Settings />} />
      </Route>
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors'>
            <AppRoutes />
            <Toaster
              position='top-right'
              toastOptions={{
                duration: 4000,
                style: {
                  background: "#fff",
                  color: "var(--toast-color)",
                },
                className: "dark:bg-gray-800 dark:text-white",
              }}
            />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
