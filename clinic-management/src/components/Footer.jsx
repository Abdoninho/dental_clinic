import React, { useEffect, useState } from "react";
import { getClinicSettings } from "../services/service";

export default function Footer() {
  const [settings, setSettings] = useState({
    clinicName: "Clinic Management",
    phone: "—",
    address: "—",
    facebook: "",
    currency: "EGP",
    examFee: 300,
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

  const year = new Date().getFullYear();

  return (
<footer className="cms-footer mt-auto cms-footer-gap">
      <div className="container py-4">
        <div className="row g-4">
          {/* Clinic */}
          <div className="col-12 col-md-4">
            <div className="cms-footer-box">
              <h5 className="fw-bold mb-2">{settings.clinicName}</h5>
              <p className="opacity-75 small mb-3">
                We provide dental services with organized appointments, invoices,
                and exam fee tracking.
              </p>

              <div className="small">
                <div className="d-flex align-items-start gap-2 mb-2">
                  <span>📍</span>
                  <div>
                    <div className="fw-semibold">Address</div>
                    <div className="opacity-75">{settings.address || "—"}</div>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-2 mb-2">
                  <span>📞</span>
                  <div>
                    <div className="fw-semibold">Phone</div>
                    <div className="opacity-75">{settings.phone || "—"}</div>
                  </div>
                </div>

                {settings.facebook ? (
                  <div className="d-flex align-items-start gap-2">
                    <span>🔗</span>
                    <div>
                      <div className="fw-semibold">Facebook</div>
                      <a
                        href={settings.facebook}
                        target="_blank"
                        rel="noreferrer"
                        className="cms-footer-link"
                      >
                        Visit our page
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Payments */}
          <div className="col-12 col-md-4">
            <div className="cms-footer-box">
              <h6 className="fw-bold mb-3">Payments</h6>
              <ul className="list-unstyled small mb-0 opacity-75">
                <li className="mb-2">
                  ✅ Exam fee is paid in the app:{" "}
                  <b className="text-white">
                    {settings.examFee} {settings.currency || "EGP"}
                  </b>
                </li>
                <li className="mb-2">🦷 Treatments are paid in the clinic.</li>
                <li className="mb-2">
                  📄 Invoice is created automatically when a request is approved.
                </li>
                <li>💳 Staff can record payments (cash/card) from Invoices.</li>
              </ul>
            </div>
          </div>

          {/* Links */}
          <div className="col-12 col-md-4">
            <div className="cms-footer-box">
              <h6 className="fw-bold mb-3">Quick Links</h6>
              <div className="d-flex flex-column gap-2 small">
                <a className="cms-footer-link" href="/dashboard">
                  Dashboard
                </a>
                <a className="cms-footer-link" href="/appointments">
                  Appointments
                </a>
                <a className="cms-footer-link" href="/invoices">
                  Invoices
                </a>
                <a className="cms-footer-link" href="/equipments">
                  Equipments
                </a>
              </div>
            </div>
          </div>
        </div>

        <hr className="cms-footer-line my-4" />

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="small opacity-75">
            © {year} {settings.clinicName}
          </div>
          <div className="small opacity-75">Built with React • Clinic System</div>
        </div>
      </div>
    </footer>
  );
}
