// src/pages/Settings.jsx
import { useEffect, useState } from "react";
import { getClinicSettings, updateClinicSettings } from "../services/service";

export default function Settings() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const isAdmin = user?.role === "admin";

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  const [form, setForm] = useState({
    clinicName: "",
    phone: "",
    address: "",
    examFee: 300,
    currency: "EGP",
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const s = await getClinicSettings();
        setForm({
          clinicName: s?.clinicName || "Clinic Management",
          phone: s?.phone || "",
          address: s?.address || "",
          examFee: Number(s?.examFee) || 300,
          currency: s?.currency || "EGP",
        });
      } catch (e) {
        setError(e?.message || "Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({
      ...p,
      [name]: name === "examFee" ? value : value,
    }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setOkMsg("");

    const examFeeNum = Number(form.examFee);
    if (!Number.isFinite(examFeeNum) || examFeeNum <= 0) {
      setSaving(false);
      return setError("Exam fee must be a valid number > 0");
    }

    try {
      await updateClinicSettings({
        clinicName: form.clinicName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        examFee: examFeeNum,
        currency: form.currency.trim() || "EGP",
      });
      setOkMsg("Saved successfully ✅");
    } catch (e2) {
      setError(e2?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="container py-4">
        <h2 className="fw-bold">Settings</h2>
        <p className="text-muted">Access denied.</p>
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: 760 }}>
      <h2 className="fw-bold mb-3">Clinic Settings</h2>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {okMsg && <div className="alert alert-success py-2">{okMsg}</div>}

      <div className="card cms-card">
        <div className="card-body">
          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : (
            <form onSubmit={save} className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label">Clinic Name</label>
                <input
                  className="form-control cms-input"
                  name="clinicName"
                  value={form.clinicName}
                  onChange={onChange}
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label">Phone</label>
                <input
                  className="form-control cms-input"
                  name="phone"
                  value={form.phone}
                  onChange={onChange}
                />
              </div>

              <div className="col-12">
                <label className="form-label">Address</label>
                <input
                  className="form-control cms-input"
                  name="address"
                  value={form.address}
                  onChange={onChange}
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Exam Fee</label>
                <input
                  type="number"
                  className="form-control cms-input"
                  name="examFee"
                  value={form.examFee}
                  onChange={onChange}
                  min="1"
                  step="1"
                  required
                />
              </div>

              <div className="col-12 col-md-4">
                <label className="form-label">Currency</label>
                <input
                  className="form-control cms-input"
                  name="currency"
                  value={form.currency}
                  onChange={onChange}
                />
              </div>

              <div className="col-12 d-flex justify-content-end">
                <button className="btn cms-btn" disabled={saving}>
                  {saving ? "Saving..." : "Save Settings"}
                </button>
              </div>

              <div className="col-12">
                <div className="small text-muted">
                  This fee will be used when approving new appointment requests.
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
