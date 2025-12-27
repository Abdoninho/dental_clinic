import { useEffect, useState } from "react";
import {
  addAppointmentRequest,
  getAppointmentRequestsByPatient,
} from "../services/service";

import { getClinicSettings } from "../services/service";

const CATEGORIES = [
  "Oral and Maxillofacial Surgery",
  "Periodontics",
  "Implant Dentistry",
  "Oral and Maxillofacial Radiology",
  "Oral Pathology",
  "General Dentistry",
  "Restorative Dentistry",
  "Endodontics",
  "Prosthodontics",
  "Orthodontics",
  "Pediatric Dentistry",
  "Cosmetic Dentistry",
  "Aesthetic Dentistry",
  "Dental Public Health",
];

const badgeClass = (status) => {
  if (status === "approved") return "cms-badge-paid";
  if (status === "rejected") return "cms-badge-danger";
  return "cms-badge-warning";
};

export default function MyRequests() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const patientId = user?.patientId;

  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    serviceCategory: CATEGORIES[0],
    preferredDate: "",
    preferredTime: "",
    note: "",
  });

  const [examFee, setExamFee] = useState(300);

useEffect(() => {
  const run = async () => {
    const s = await getClinicSettings();
    setExamFee(Number(s?.examFee) || 300);
  };
  run();
}, []);



  const load = async () => {
    const data = await getAppointmentRequestsByPatient(patientId);
    // newest first
    setItems([...data].sort((a, b) => (b.id || 0) - (a.id || 0)));
  };

  useEffect(() => {
    if (patientId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const createdAt = new Date().toISOString();

    await addAppointmentRequest({
      patientId,
      serviceCategory: form.serviceCategory,
      preferredDate: form.preferredDate,
      preferredTime: form.preferredTime,
      note: form.note,
      status: "pending",
      createdAt,
    });

    setForm((p) => ({ ...p, preferredDate: "", preferredTime: "", note: "" }));
    await load();
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-3">My Appointment Requests</h2>

      <div className="card cms-card mb-4">
        <div className="card-body">
          <h6 className="fw-bold mb-3">Create New Request</h6>

          <form className="row g-2" onSubmit={submit}>
            <div className="col-12">
              <label className="form-label">Category</label>
              <select className="form-select cms-input" name="serviceCategory" value={form.serviceCategory} onChange={onChange}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="col-6">
              <label className="form-label">Preferred Date</label>
              <input type="date" className="form-control cms-input" name="preferredDate" value={form.preferredDate} onChange={onChange} required />
            </div>

            <div className="col-6">
              <label className="form-label">Preferred Time</label>
              <input type="time" className="form-control cms-input" name="preferredTime" value={form.preferredTime} onChange={onChange} required />
            </div>

            <div className="col-12">
              <label className="form-label">Note (optional)</label>
              <input className="form-control cms-input" name="note" value={form.note} onChange={onChange} placeholder="Any info for receptionist..." />
            </div>

            <div className="col-12">
              <button className="btn cms-btn w-100">Submit Request</button>
            </div>
          </form>

          <div className="small text-muted mt-2">
            * Exam fee in the app is <b>{examFee}EGP</b> (treatments are paid in the clinic).
          </div>
        </div>
      </div>

      <div className="card cms-card">
        <div className="card-body">
          <h6 className="fw-bold mb-3">Requests</h6>

          {items.length === 0 ? (
            <p className="text-muted mb-0">No requests yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Date/Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((r) => (
                    <tr key={r.id}>
                      <td>{r.serviceCategory}</td>
                      <td className="text-muted">{r.preferredDate} {r.preferredTime}</td>
                      <td>
                        <span className={`badge ${badgeClass(r.status)}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
