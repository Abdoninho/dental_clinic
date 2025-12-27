/* eslint-disable no-unsafe-finally */
import { useEffect, useMemo, useState } from "react";
import {
  getAppointments,
  updateAppointment,
  getDoctors,
  getPatients,
  getClinicSettings,
} from "../services/service";
import { getLocalISODate } from "../utils/date";
import Pagination from "../components/Pagination";

export default function Appointments() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");

  const canSeeAll = user?.role === "admin" || user?.role === "receptionist";
  const canEditStatus =
    user?.role === "admin" ||
    user?.role === "receptionist" ||
    user?.role === "doctor";
  const isDoctor = user?.role === "doctor";
  const isPatient = user?.role === "patient";

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState("today"); // today | all
  const [error, setError] = useState("");

  const todayStr = getLocalISODate(); // YYYY-MM-DD
  const [examFee, setExamFee] = useState(300);

  // pagination
  const [page, setPage] = useState(1);
  const pageSize = 8; // change as you like

  useEffect(() => {
    const run = async () => {
      try {
        const s = await getClinicSettings();
        setExamFee(Number(s?.examFee) || 300);
      } catch {
        setExamFee(300);
      }
    };
    run();
  }, []);

  const load = async (aliveRef) => {
    setLoading(true);
    setError("");
    try {
      const [docs, pats] = await Promise.all([getDoctors(), getPatients()]);
      if (aliveRef && !aliveRef.current) return;

      setDoctors(docs || []);
      setPatients(pats || []);

      let data = [];

      if (canSeeAll) {
        data = await getAppointments();
      } else if (isDoctor) {
        data = await getAppointments({ doctorId: user?.doctorId });
      } else if (isPatient) {
        data = await getAppointments({ patientId: user?.patientId });
      } else {
        data = [];
      }

      if (aliveRef && !aliveRef.current) return;

      // Sort newest first
      data = [...(data || [])].sort((a, b) =>
        String(b.id).localeCompare(String(a.id))
      );
      setAppointments(data);
    } catch (e) {
      setError(e?.message || "Failed to load appointments");
    } finally {
      
      if (aliveRef && !aliveRef.current) return;
      setLoading(false);
    }
  };

  useEffect(() => {
    const aliveRef = { current: true };
    load(aliveRef);
    return () => {
      aliveRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const doctorNameById = useMemo(() => {
    const map = new Map();
    (doctors || []).forEach((d) => map.set(d.id, d.fullName));
    return map;
  }, [doctors]);

  const patientNameById = useMemo(() => {
    const map = new Map();
    (patients || []).forEach((p) => map.set(p.id, p.fullName));
    return map;
  }, [patients]);

  const shown = useMemo(() => {
    const base =
      filter === "today"
        ? appointments.filter((a) => a.date === todayStr)
        : appointments;
    return base;
  }, [appointments, filter, todayStr]);

  // reset page when filter / data changes
  useEffect(() => {
    setPage(1);
  }, [filter, shown.length]);

  // slice for current page
  const totalItems = shown.length;
  const start = (page - 1) * pageSize;
  const pagedShown = shown.slice(start, start + pageSize);

  const badgeClass = (status) => {
    if (status === "upcoming") return "badge text-bg-primary";
    if (status === "completed") return "badge text-bg-success";
    if (status === "cancelled") return "badge text-bg-secondary";
    return "badge text-bg-light";
  };

  const setStatus = async (appt, status) => {
    setError("");
    setBusyId(appt.id);
    try {
      await updateAppointment(appt.id, { ...appt, status });
      setAppointments((prev) =>
        prev.map((x) => (String(x.id) === String(appt.id) ? { ...x, status } : x))
      );
    } catch (e) {
      setError(e?.message || "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  const canCancel = (appt) =>
    (user?.role === "admin" || user?.role === "receptionist") &&
    appt.status !== "cancelled";
  const canComplete = (appt) =>
    (user?.role === "admin" ||
      user?.role === "receptionist" ||
      user?.role === "doctor") &&
    appt.status === "upcoming";

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Appointments</h2>
          <div className="text-muted small">
            {canSeeAll
              ? "Admin/Receptionist: viewing all appointments"
              : isDoctor
              ? `Doctor: viewing your appointments (doctorId: ${user?.doctorId})`
              : isPatient
              ? "Patient: viewing your appointments"
              : "No access"}
          </div>
        </div>

        <div className="d-flex gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: 160 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="all">All</option>
          </select>

          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => {
              const aliveRef = { current: true };
              load(aliveRef);
            }}
          >
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="card cms-card">
        <div className="card-body">
          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : shown.length === 0 ? (
            <p className="text-muted mb-0">No appointments found.</p>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Status</th>
                      <th className="text-end">Exam Fee</th>
                      {canEditStatus && <th className="text-end">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedShown.map((a) => (
                      <tr key={a.id}>
                        <td className="text-muted">{a.id}</td>
                        <td>{a.date}</td>
                        <td>{a.time}</td>
                        <td>
                          {patientNameById.get(a.patientId) || `#${a.patientId}`}
                        </td>
                        <td>
                          {doctorNameById.get(a.doctorId) || `#${a.doctorId}`}
                        </td>
                        <td>
                          <span className={badgeClass(a.status)}>{a.status}</span>
                        </td>
                        <td className="text-end">{a.fee} EGP</td>

                        {canEditStatus && (
                          <td className="text-end">
                            <div className="d-inline-flex gap-2">
                              {canComplete(a) && (
                                <button
                                  className="btn btn-sm cms-btn"
                                  disabled={busyId === a.id}
                                  onClick={() => setStatus(a, "completed")}
                                >
                                  {busyId === a.id ? "..." : "Complete"}
                                </button>
                              )}

                              {canCancel(a) && (
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  disabled={busyId === a.id}
                                  onClick={() => setStatus(a, "cancelled")}
                                >
                                  {busyId === a.id ? "..." : "Cancel"}
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={page}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setPage}
              />

              <div className="small text-muted mt-2 text-center">
                Showing {Math.min(start + 1, totalItems)}–{Math.min(start + pageSize, totalItems)} of{" "}
                {totalItems}
              </div>
            </>
          )}

          <div className="small text-muted mt-2">
            Note: The app charges only the <b>{examFee} EGP</b>. Treatments are
            paid in the clinic.
          </div>
        </div>
      </div>
    </div>
  );
}
