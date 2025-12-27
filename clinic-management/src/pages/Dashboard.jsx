// src/pages/Dashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { getLocalISODate } from "../utils/date";
import { getClinicSettings } from "../services/service";
import {
  getPatients,
  getDoctors,
  getAppointments,
  getAppointmentRequests,
  getAppointmentRequestsByPatient,
  getEquipments,
} from "../services/service";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const role = user?.role;



const today = getLocalISODate();


  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors]= useState([]);
  const [equipments, setEquipments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [requests, setRequests] = useState([]);

  const canSeeAll = role === "admin" || role === "receptionist";
  const [examFee, setExamFee] = useState(300);

useEffect(() => {
  const run = async () => {
    const s = await getClinicSettings();
    setExamFee(Number(s?.examFee) || 300);
  };
  run();
}, []);



  const loadDashboard = async (aliveRef) => {
    setLoading(true);
    setErr("");

    try {
      // Base calls
      const baseCalls = [getPatients(), getDoctors(), getEquipments()];

      // Role-based appointment load
      const apptCall = canSeeAll
        ? getAppointments()
        : role === "doctor"
        ? getAppointments({ doctorId: user?.doctorId })
        : role === "patient"
        ? getAppointments({ patientId: user?.patientId })
        : Promise.resolve([]);

      // Role-based requests load
      const reqCall = canSeeAll
        ? getAppointmentRequests()
        : role === "patient"
        ? getAppointmentRequestsByPatient(user?.patientId)
        : Promise.resolve([]);

      const [pats, docs, eqs, appts, reqs] = await Promise.all([
        ...baseCalls,
        apptCall,
        reqCall,
      ]);

      if (aliveRef && !aliveRef.current) return;

      setPatients(pats || []);
      setDoctors(docs || []);
      setEquipments(eqs || []);
      setAppointments(appts || []);
      setRequests(reqs || []);
    } catch (e) {
      if (aliveRef && !aliveRef.current) return;
      setErr(e?.message || "Failed to load dashboard");
    } finally {
      
      // eslint-disable-next-line no-unsafe-finally
      if (aliveRef && !aliveRef.current) return;
      setLoading(false);
    }
  };

  useEffect(() => {
    const aliveRef = { current: true };
    loadDashboard(aliveRef);

    return () => {
      aliveRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canSeeAll, role, user?.doctorId, user?.patientId]);

  // Metrics
  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.date === today),
    [appointments, today]
  );

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === "pending").length,
    [requests]
  );

  const apptByStatus = useMemo(() => {
    const counts = { upcoming: 0, completed: 0, cancelled: 0 };
    appointments.forEach((a) => {
      const s = a.status || "upcoming";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [appointments]);

  const reqByStatus = useMemo(() => {
    const counts = { pending: 0, approved: 0, rejected: 0 };
    requests.forEach((r) => {
      const s = r.status || "pending";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [requests]);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h2 className="fw-bold mb-0">Dashboard</h2>
          <div className="text-muted small">
            Welcome, <b>{user?.name || user?.username}</b> ({role})
          </div>
        </div>

        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={() => loadDashboard({ current: true })}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {err && <div className="alert alert-danger py-2">{err}</div>}

      {/* Cards */}
      <div className="row g-3 mb-3">
        {canSeeAll && (
          <div className="col-12 col-md-6 col-lg-3">
            <div className="card cms-card h-100">
              <div className="card-body">
                <div className="text-muted small">Pending Requests</div>
                <div className="display-6 fw-bold">{pendingCount}</div>
                <div className="text-muted small">Need action</div>
              </div>
            </div>
          </div>
        )}

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card cms-card h-100">
            <div className="card-body">
              <div className="text-muted small">Today Appointments</div>
              <div className="display-6 fw-bold">{todayAppointments.length}</div>
              <div className="text-muted small">{today}</div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card cms-card h-100">
            <div className="card-body">
              <div className="text-muted small">Total Patients</div>
              <div className="display-6 fw-bold">{patients.length}</div>
              <div className="text-muted small">Registered</div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card cms-card h-100">
            <div className="card-body">
              <div className="text-muted small">Total Doctors</div>
              <div className="display-6 fw-bold">{doctors.length}</div>
              <div className="text-muted small">Clinic team</div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <div className="card cms-card h-100">
            <div className="card-body">
              <div className="text-muted small">Dental Equipments</div>
              <div className="display-6 fw-bold">{equipments.length}</div>
              <div className="text-muted small">Inventory</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <div className="card cms-card h-100">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h6 className="fw-bold mb-0">Appointments by Status</h6>
                <span className="text-muted small">
                  {canSeeAll ? "All clinic" : "Your scope"}
                </span>
              </div>

              {loading ? (
                <p className="text-muted mb-0">Loading...</p>
              ) : (
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={apptByStatus}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                      />
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card cms-card h-100">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h6 className="fw-bold mb-0">Requests by Status</h6>
                <span className="text-muted small">
                  {canSeeAll
                    ? "All requests"
                    : role === "patient"
                    ? "My requests"
                    : "—"}
                </span>
              </div>

              {loading ? (
                <p className="text-muted mb-0">Loading...</p>
              ) : (
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reqByStatus}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="small text-muted mt-3">
        Payments inside the app are only for <b>exam fee ({examFee} EGP)</b>. Dental
        procedures are paid in the clinic.
      </div>
    </div>
  );
}
