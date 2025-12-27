import React, { useState } from "react";
import { authAPI } from "../../API/auth.js";

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [role, setRole] = useState("customer"); // Default role
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // HANDLE ADMIN LOGIN
      if (role === "admin") {
        const HARDCODED_ADMIN = {
          email: 'admin@elderlycare.com',
          password: 'admin123'
        };

        if (formData.email === HARDCODED_ADMIN.email && formData.password === HARDCODED_ADMIN.password) {
          const mockAdminUser = {
            _id: 'admin_001',
            name: 'Admin User',
            email: HARDCODED_ADMIN.email,
            role: 'admin'
          };
          const mockToken = 'mock_admin_token_' + Date.now();

          localStorage.setItem('token', mockToken);
          localStorage.setItem('user', JSON.stringify(mockAdminUser));

          onLoginSuccess(mockAdminUser);
          setFormData({ email: "", password: "" });
          return;
        } else {
          throw new Error("Invalid admin credentials");
        }
      }

      // HANDLE USER/ASSISTANT LOGIN
      // Adjust payload based on backend expectation if needed, 
      // or just send email/password and let backend decide based on DB,
      // but usually the backend tells us the role. 
      // Current API login takes {email, password}.
      const response = await authAPI.login(formData);

      // Verify role matches (optional, depending on requirements)
      // If user logs in as 'assistant' but backend says 'customer', we might want to warn or handle it.
      // For now, we trust the successful login and redirect based on the ACTUAL role returned by backend.

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));
      localStorage.setItem("rememberedUser", JSON.stringify(response.user));

      onLoginSuccess(response.user);

      setFormData({ email: "", password: "" });
      setError("");
    } catch (err) {
      setError(err.message || "Login failed");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 hover:text-red-600 text-xl"
        >
          ×
        </button>

        <h2 className="text-2xl font-bold mb-4 text-center">Login</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* ROLE SELECTOR */}
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              I am a...
            </label>
            <select
              name="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="customer">User</option>
              <option value="assistant">Assistant</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>


      </div>
    </div>
  );
};

export default LoginModal; 