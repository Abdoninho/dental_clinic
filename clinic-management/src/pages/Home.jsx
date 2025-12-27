// src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getClinicSettings } from "../services/service";

export default function Home() {
  const [settings, setSettings] = useState({
    clinicName: "Clinic Management",
    phone: "—",
    address: "—",
    examFee: 300,
    currency: "EGP",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const s = await getClinicSettings();
        setSettings((prev) => ({
          ...prev,
          ...s,
          examFee: Number(s?.examFee) || prev.examFee,
        }));
      } catch {
        // keep defaults
      }
    };
    load();
  }, []);

  return (
    <div className="container py-5">
      <div className="row align-items-center g-4">
        {/* Left */}
        <div className="col-12 col-lg-6">
          <h1 className="fw-bold mb-2">{settings.clinicName}</h1>
          <p className="text-muted mb-3">
            Manage appointments, requests, invoices, and exam fees in one place.
          </p>

          <div className="d-flex flex-column gap-2 mb-4">
            <div className="d-flex align-items-center gap-2 text-muted">
              <span>📍</span>
              <span>{settings.address}</span>
            </div>
            <div className="d-flex align-items-center gap-2 text-muted">
              <span>📞</span>
              <span>{settings.phone}</span>
            </div>
            <div className="d-flex align-items-center gap-2 text-muted">
              <span>✅</span>
              <span>
                Exam fee: <b>{settings.examFee} {settings.currency}</b> (paid in the app)
              </span>
            </div>
            <div className="d-flex align-items-center gap-2 text-muted">
              <span>🦷</span>
              <span>Treatments are paid in the clinic.</span>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <Link className="btn cms-btn" to="/login">
              Login
            </Link>
            <Link className="btn btn-outline-secondary" to="/register">
              Create account
            </Link>
          </div>

          <div className="small text-muted mt-3">
            Staff accounts are created by the admin. Patients can register.
          </div>
        </div>

        {/* Right */}
        <div className="col-12 col-lg-6">
          <div className="card cms-card">
            <div className="card-body">
              <h5 className="fw-bold mb-3">What you can do</h5>

              <div className="d-flex flex-column gap-3">
                <div className="d-flex gap-3">
                  <div style={{ fontSize: 22 }}>📅</div>
                  <div>
                    <div className="fw-semibold">Appointments</div>
                    <div className="text-muted small">
                      Track upcoming/completed/cancelled appointments.
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-3">
                  <div style={{ fontSize: 22 }}>📝</div>
                  <div>
                    <div className="fw-semibold">Requests</div>
                    <div className="text-muted small">
                      Patients request appointments. Staff approves/rejects.
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-3">
                  <div style={{ fontSize: 22 }}>🧾</div>
                  <div>
                    <div className="fw-semibold">Invoices</div>
                    <div className="text-muted small">
                      Invoice is created automatically on approval (exam fee).
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-3">
                  <div style={{ fontSize: 22 }}>🦷</div>
                  <div>
                    <div className="fw-semibold">Clinic Management</div>
                    <div className="text-muted small">
                      Manage patients, doctors, equipments, and settings.
                    </div>
                  </div>
                </div>
              </div>

              <hr />

              <div className="small text-muted">
                Tip: Login as <b>admin</b> to manage doctors/settings, or register as a patient.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
