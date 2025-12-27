import { useEffect, useMemo, useState } from "react";
import {
  getAppointmentRequests,
  approveRequestToAppointment,
  rejectRequest,
  getPatients,
  getDoctors,
  getClinicSettings,
} from "../services/service";

export default function Requests() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const isStaff = user?.role === "admin" || user?.role === "receptionist";

  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");
  const [error, setError] = useState("");

  const [examFee, setExamFee] = useState(300);

  const loadAll = async (aliveRef) => {
    setLoading(true);
    setError("");

    try {
      const [settings, reqs, pats, docs] = await Promise.all([
        getClinicSettings(),
        getAppointmentRequests(),
        getPatients(),
        getDoctors(),
      ]);

      if (aliveRef && !aliveRef.current) return;

      setExamFee(Number(settings?.examFee) || 300);
      setItems([...reqs].sort((a, b) => (b.id || 0) - (a.id || 0)));
      setPatients(pats || []);
      setDoctors(docs || []);
    } catch (e) {
      if (aliveRef && !aliveRef.current) return;
      setError(e?.message || "Failed to load requests");
    } finally {
      
      // eslint-disable-next-line no-unsafe-finally
      if (aliveRef && !aliveRef.current) return;
      setLoading(false);
    }
  };

  useEffect(() => {
    const aliveRef = { current: true };
    loadAll(aliveRef);
    return () => {
      aliveRef.current = false;
    };
  }, []);

  const patientMap = useMemo(() => {
    const map = new Map();
    patients.forEach((p) => map.set(p.id, p));
    return map;
  }, [patients]);

  const doctorMap = useMemo(() => {
    const map = new Map();
    doctors.forEach((d) => map.set(d.id, d));
    return map;
  }, [doctors]);

  const filtered = useMemo(() => {
    return items.filter((x) => x.status === activeTab);
  }, [items, activeTab]);

  const approve = async (id) => {
    setLoading(true);
    setError("");
    try {
      await approveRequestToAppointment(id, user.id);
      const aliveRef = { current: true };
      await loadAll(aliveRef);
      setActiveTab("approved");
    } catch (e) {
      setError(e?.message || "Approve failed");
    } finally {
      setLoading(false);
    }
  };

  const reject = async (id) => {
    const reason = prompt("Reject reason (optional):") || "";
    setLoading(true);
    setError("");
    try {
      await rejectRequest(id, user.id, reason);
      const aliveRef = { current: true };
      await loadAll(aliveRef);
      setActiveTab("rejected");
    } catch (e) {
      setError(e?.message || "Reject failed");
    } finally {
      setLoading(false);
    }
  };

  const tabBtn = (key, label) => (
    <button
      type="button"
      className={`btn btn-sm ${
        activeTab === key ? "cms-btn" : "btn-outline-secondary"
      }`}
      onClick={() => setActiveTab(key)}
      disabled={loading}
    >
      {label}
    </button>
  );

  if (!isStaff) {
    return (
      <div className="container py-4">
        <h2 className="fw-bold">Appointment Requests</h2>
        <p className="text-muted">Access denied.</p>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Appointment Requests</h2>
          <div className="text-muted small">
            Approve creates appointment + invoice (exam fee <b>{examFee} EGP</b>) and auto-assigns Doctor 1/2.
          </div>
        </div>

        <div className="d-flex gap-2">
          {tabBtn("pending", "Pending")}
          {tabBtn("approved", "Approved")}
          {tabBtn("rejected", "Rejected")}
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => {
              const aliveRef = { current: true };
              loadAll(aliveRef);
            }}
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="card cms-card">
        <div className="card-body">
          {error && <div className="alert alert-danger py-2">{error}</div>}

          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted mb-0">No {activeTab} requests.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Category</th>
                    <th>Preferred</th>
                    <th>Status</th>
                    <th>Assigned Doctor</th>
                    <th>Reason</th>
                    {activeTab === "pending" && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((r) => {
                    const p = patientMap.get(r.patientId);
                    const d = doctorMap.get(r.assignedDoctorId);

                    return (
                      <tr key={r.id}>
                        <td className="text-muted">{r.id}</td>

                        <td>
                          <div className="fw-semibold">
                            {p?.fullName || `Patient #${r.patientId}`}
                          </div>
                          <div className="text-muted small">
                            {p?.phone ? `📞 ${p.phone}` : "—"}
                          </div>
                        </td>

                        <td>{r.serviceCategory}</td>

                        <td className="text-muted">
                          {r.preferredDate} {r.preferredTime}
                        </td>

                        <td>
                          <span
                            className={`badge ${
                              r.status === "pending"
                                ? "text-bg-warning"
                                : r.status === "approved"
                                ? "text-bg-success"
                                : "text-bg-danger"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>

                        <td>
                          {r.status === "approved"
                            ? d?.fullName || `Doctor #${r.assignedDoctorId}`
                            : "—"}
                        </td>

                        <td className="text-muted small">
                          {r.status === "rejected" ? r.rejectionReason || "—" : "—"}
                        </td>

                        {activeTab === "pending" && (
                          <td className="d-flex gap-2">
                            <button
                              className="btn btn-sm cms-btn"
                              onClick={() => approve(r.id)}
                              disabled={loading}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => reject(r.id)}
                              disabled={loading}
                            >
                              Reject
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="small text-muted mt-2">
            Exam fee is dynamic from Settings: <b>{examFee} EGP</b>.
          </div>
        </div>
      </div>
    </div>
  );
}
