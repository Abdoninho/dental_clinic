import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import DarkLightMode from "./darkLightMode";

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const isAdmin = user?.role === "admin";
 const isPatient = user?.role === "patient"; 
 const isStaff = user?.role === "admin" || user?.role === "receptionist";
  if (!user) return null;

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.removeItem("cms_user");
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `nav-link cms-navlink ${isActive ? "cms-active" : ""}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark cms-navbar shadow-sm sticky-top">
      <div className="container">
        {/* Brand */}
        <NavLink className="navbar-brand fw-bold cms-brand" to="/dashboard">
          Clinic Management
        </NavLink>

        {/* Mobile toggler */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#cmsNavbar"
          aria-controls="cmsNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* Links */}
        <div className="collapse navbar-collapse" id="cmsNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className={linkClass} to="/dashboard">
                Dashboard
              </NavLink>
            </li>

            {isPatient && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/my-requests">
                  My Requests
                </NavLink>
              </li>
            )}
            {isStaff && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/requests">
                  Requests
                </NavLink>
              </li>
            )}

            <li className="nav-item">
              <NavLink className={linkClass} to="/patients">
                Patients
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/appointments">
                Appointments
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/equipments">
                Equipments
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={linkClass} to="/invoices">
                Invoices
              </NavLink>
            </li>

            {isAdmin && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/doctors">
                  Doctors
                </NavLink>
              </li>
            )}

            {isAdmin && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/settings">
                  Settings
                </NavLink>
              </li>
            )}

          </ul>

          {/* Right side */}
          <div className="d-flex align-items-center gap-2">
            <span className="text-light small opacity-75">
              {user.name} ({user.role})
            </span>
            <DarkLightMode />
              <button className="btn btn-sm cms-btn-outline" onClick={handleLogout}>
                Logout
              </button>


          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
