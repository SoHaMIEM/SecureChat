import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import { useEffect } from 'react';

function App() {
  const { token, loadUser, theme, toggleTheme } = useAuthStore();

  useEffect(() => {
    // Apply theme on mount
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    // Load user from token if available
    if (token) {
      loadUser();
    }
  }, [token, loadUser]);

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Routes>
          <Route
            path="/"
            element={token ? <Navigate to="/chat" /> : <Navigate to="/login" />}
          />
          <Route
            path="/login"
            element={!token ? <LoginPage /> : <Navigate to="/chat" />}
          />
          <Route
            path="/register"
            element={!token ? <RegisterPage /> : <Navigate to="/chat" />}
          />
          <Route
            path="/chat"
            element={token ? <ChatPage /> : <Navigate to="/login" />}
          />
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'glass-card',
            style: {
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
            },
            duration: 4000,
          }}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
