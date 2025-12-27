import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/service";
import { Link } from "react-router-dom";
const Login = () => {
  const [identifier, setIdentifier] = useState(""); // email OR username
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login({ identifier, password });

      if (user.isActive === false) {
        setError("Your account is disabled. Contact admin.");
        setLoading(false);
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err?.message || "Invalid username/email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-3">
      <div className="container" style={{ maxWidth: 420 }}>
        <div className="card cms-card cms-shadow border-0">
          <div className="card-body p-4">
            <h3 className="fw-bold mb-1 text-center">Clinic Management</h3>
            <p className="text-muted text-center mb-4">Login to your account</p>

            {error && <div className="alert alert-danger py-2">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Email or Username</label>
                <input
                  className="form-control cms-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  placeholder="admin@clinic.com or admin"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control cms-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
              </div>

              <button className="btn w-100 cms-btn" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
              
            </form>
            <div className="text-center mt-3 small text-muted">
              New patient? <Link to="/register">Create account</Link>
            </div>

          </div>
        </div>

        <p className="text-center text-muted small mt-3 mb-0">
          © {new Date().getFullYear()} Clinic System
        </p>
      </div>
    </div>
  );
};

export default Login;
