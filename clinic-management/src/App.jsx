// src/App.jsx
import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Equipments from "./pages/Equipments";
import Doctors from "./pages/Doctors";
import Invoices from "./pages/Invoices";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import MyRequests from "./pages/MyRequests";
import Requests from "./pages/Requests";

const App = () => {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const location = useLocation();

  // ✅ No footer on these routes
  const hideFooterPaths = ["/login", "/register"];
  const hideFooter = hideFooterPaths.includes(location.pathname);

  // ✅ Optional: also hide navbar on public pages (your navbar already checks user)
  const showNavbar = Boolean(user);

  return (
    <div className="d-flex flex-column min-vh-100">
      {showNavbar ? <Navbar /> : null}

      <main className="flex-grow-1 cms-main">
        <Routes>
          {/* ✅ Home page */}
          <Route
            path="/"
            element={user ? <Navigate to="/dashboard" replace /> : <Home />}
          />

          {/* ✅ Public */}
          <Route
            path="/login"
            element={user ? <Navigate to="/dashboard" replace /> : <Login />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/dashboard" replace /> : <Register />}
          />

          {/* ✅ Patient only */}
          <Route
            path="/my-requests"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <MyRequests />
              </ProtectedRoute>
            }
          />

          {/* ✅ Admin + Receptionist */}
          <Route
            path="/requests"
            element={
              <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
                <Requests />
              </ProtectedRoute>
            }
          />

          {/* ✅ Any logged in user */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute>
                <Appointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/equipments"
            element={
              <ProtectedRoute>
                <Equipments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/invoices"
            element={
              <ProtectedRoute>
                <Invoices />
              </ProtectedRoute>
            }
          />

          {/* ✅ Admin + Receptionist only */}
          <Route
            path="/patients"
            element={
              <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
                <Patients />
              </ProtectedRoute>
            }
          />

          {/* ✅ Admin only */}
          <Route
            path="/doctors"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Doctors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Not Found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* ✅ Footer hidden on login/register */}
      {!hideFooter ? <Footer /> : null}
    </div>
  );
};

export default App;
