import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerPatientAccount } from "../services/service";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    age: "",
    gender: "M",
    address: "",
    email: "",
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerPatientAccount(form);
      navigate("/my-requests", { replace: true });
    } catch (err) {
      setError(err?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-3">
      <div className="container" style={{ maxWidth: 520 }}>
        <div className="card cms-card cms-shadow border-0">
          <div className="card-body p-4">
            <h3 className="fw-bold text-center mb-1">Patient Register</h3>
            <p className="text-muted text-center mb-4">
              Create your account to request an appointment
            </p>

            {error && <div className="alert alert-danger py-2">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Full Name</label>
                <input className="form-control cms-input" name="fullName" value={form.fullName} onChange={onChange} required />
              </div>

              <div className="row g-2">
                <div className="col-7">
                  <label className="form-label">Phone</label>
                  <input className="form-control cms-input" name="phone" value={form.phone} onChange={onChange} required />
                </div>
                <div className="col-3">
                  <label className="form-label">Age</label>
                  <input className="form-control cms-input" name="age" value={form.age} onChange={onChange} required />
                </div>
                <div className="col-2">
                  <label className="form-label">G</label>
                  <select className="form-select cms-input" name="gender" value={form.gender} onChange={onChange}>
                    <option value="M">M</option>
                    <option value="F">F</option>
                  </select>
                </div>
              </div>

              <div className="mb-3 mt-2">
                <label className="form-label">Address</label>
                <input className="form-control cms-input" name="address" value={form.address} onChange={onChange} required />
              </div>

              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control cms-input" name="email" value={form.email} onChange={onChange} required />
              </div>

              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label">Username</label>
                  <input className="form-control cms-input" name="username" value={form.username} onChange={onChange} required />
                </div>
                <div className="col-6">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control cms-input" name="password" value={form.password} onChange={onChange} required />
                </div>
              </div>

              <button className="btn w-100 cms-btn mt-3" disabled={loading}>
                {loading ? "Creating account..." : "Register"}
              </button>
            </form>

            <div className="text-center mt-3 small text-muted">
              Already have an account? <Link to="/login">Login</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
