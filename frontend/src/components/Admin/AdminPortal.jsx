import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginPage from "./LoginPage";
import Dashboard from "./AdminDashboard";
import { authAPI } from "../../API/auth.js";

export default function AdminPortal() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const user = authAPI.getCurrentUser();
    setIsLoggedIn(!!user);
    setIsAdmin(user?.role === 'admin');
  }, []);

  const handleLogout = () => {
    // Clear auth data
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Update state
    setIsLoggedIn(false);
    setIsAdmin(false);

    // Redirect to homepage
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {!isLoggedIn || !isAdmin ? (
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
      ) : (
        <Dashboard
          sidebarOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
