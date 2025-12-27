import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container py-5 text-center">
      <h2 className="fw-bold">404</h2>
      <p className="text-muted">Page not found.</p>
      <Link className="btn btn-dark" to="/dashboard">Go to Dashboard</Link>
    </div>
  );
}
