import { useEffect, useMemo, useState } from "react";
import {
  getInvoices,
  addPayment,
  recalcInvoicePaymentStatus,
  cancelInvoice,
  refundInvoice,
  getPatients,
  getDoctors,
  getAppointments,
} from "../services/service";

const money = (n) => `${Number(n || 0).toLocaleString()} EGP`;

export default function Invoices() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const role = user?.role;

  const isStaff = role === "admin" || role === "receptionist";
  const isPatient = role === "patient";

  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Payment modal state
  const [showPay, setShowPay] = useState(false);
  const [payInvoice, setPayInvoice] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("cash");
  const [payNote, setPayNote] = useState("");

  const load = async (aliveRef) => {
    setLoading(true);
    setErr("");
    try {
      const [pats, docs, appts] = await Promise.all([
        getPatients(),
        getDoctors(),
        getAppointments(),
      ]);

      if (aliveRef && !aliveRef.current) return;

      setPatients(pats || []);
      setDoctors(docs || []);
      setAppointments(appts || []);

      let inv = [];
      if (isStaff) {
        inv = await getInvoices();
      } else if (isPatient) {
        inv = await getInvoices({ patientId: user.patientId });
      } else {
        inv = [];
      }

      if (aliveRef && !aliveRef.current) return;

      inv = [...(inv || [])].sort((a, b) => (b.id || 0) - (a.id || 0));
      setItems(inv);
    } catch (e) {
      setErr(e?.message || "Failed to load invoices");
    } finally {

      // eslint-disable-next-line no-unsafe-finally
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

  const patientName = useMemo(() => {
    const m = new Map();
    patients.forEach((p) => m.set(p.id, p.fullName));
    return m;
  }, [patients]);

  const doctorName = useMemo(() => {
    const m = new Map();
    doctors.forEach((d) => m.set(d.id, d.fullName));
    return m;
  }, [doctors]);

  const appointmentMap = useMemo(() => {
    const m = new Map();
    appointments.forEach((a) => m.set(a.id, a));
    return m;
  }, [appointments]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((inv) => {
      if (tab !== "all" && inv.status !== tab) return false;
      if (!query) return true;

      const pName = (patientName.get(inv.patientId) || "").toLowerCase();
      const dName = (doctorName.get(inv.doctorId) || "").toLowerCase();
      const idStr = String(inv.id || "");
      const appt = appointmentMap.get(inv.appointmentId);
      const apptStr = appt ? `${appt.date} ${appt.time}` : "";

      return (
        pName.includes(query) ||
        dName.includes(query) ||
        idStr.includes(query) ||
        apptStr.toLowerCase().includes(query)
      );
    });
  }, [items, tab, q, patientName, doctorName, appointmentMap]);

  const badge = (status) => {
    if (status === "paid") return "badge text-bg-success";
    if (status === "partial") return "badge text-bg-warning";
    if (status === "unpaid") return "badge text-bg-danger";
    if (status === "cancelled") return "badge text-bg-secondary";
    if (status === "refunded") return "badge text-bg-info";
    return "badge text-bg-light";
  };

  const openPay = (inv) => {
    setErr("");
    setPayInvoice(inv);

    const total = Number(inv.total ?? inv.amount ?? 0);
    const paid = Number(inv.paidAmount ?? 0);
    const balance = Number(inv.balanceDue ?? Math.max(total - paid, 0));

    setPayAmount(String(balance > 0 ? balance : ""));
    setPayMethod("cash");
    setPayNote("");
    setShowPay(true);
  };

  const closePay = () => {
    setShowPay(false);
    setPayInvoice(null);
  };

  const submitPayment = async (e) => {
    e.preventDefault();
    if (!payInvoice) return;

    const amt = Number(payAmount);
    if (!amt || amt <= 0) return setErr("Payment amount must be > 0");

    setLoading(true);
    setErr("");
    try {
      await addPayment({
        invoiceId: payInvoice.id,
        amount: amt,
        method: payMethod,
        paidAt: new Date().toISOString(),
        receivedBy: user.id,
        note: payNote,
      });

      await recalcInvoicePaymentStatus(payInvoice.id);

      closePay();
      await load({ current: true });
    } catch (e2) {
      setErr(e2?.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  const doCancel = async (invId) => {
    const ok = confirm("Cancel this invoice?");
    if (!ok) return;

    setLoading(true);
    setErr("");
    try {
      await cancelInvoice(invId);
      await load({ current: true });
    } catch (e) {
      setErr(e?.message || "Cancel failed");
    } finally {
      setLoading(false);
    }
  };

  const doRefund = async (invId) => {
    const ok = confirm("Refund this invoice?");
    if (!ok) return;

    setLoading(true);
    setErr("");
    try {
      await refundInvoice(invId, user.id);
      await load({ current: true });
    } catch (e) {
      setErr(e?.message || "Refund failed");
    } finally {
      setLoading(false);
    }
  };

  if (!isStaff && !isPatient) {
    return (
      <div className="container py-4">
        <h2 className="fw-bold">Invoices</h2>
        <p className="text-muted">Access denied.</p>
      </div>
    );
  }

  const tabBtn = (key, label) => (
    <button
      type="button"
      className={`btn btn-sm ${tab === key ? "cms-btn" : "btn-outline-secondary"}`}
      onClick={() => setTab(key)}
      disabled={loading}
    >
      {label}
    </button>
  );

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div>
          <h2 className="fw-bold m-0">Invoices</h2>
          <div className="text-muted small">
            {isStaff ? "Staff: manage exam fee invoices and payments." : "Patient: view your exam fee invoices."}
          </div>
        </div>

        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={() => load({ current: true })}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <div className="card cms-card mb-3">
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2 mb-2">
            {tabBtn("all", "All")}
            {tabBtn("unpaid", "Unpaid")}
            {tabBtn("partial", "Partial")}
            {tabBtn("paid", "Paid")}
            {tabBtn("cancelled", "Cancelled")}
            {tabBtn("refunded", "Refunded")}
          </div>

          <input
            className="form-control cms-input"
            placeholder="Search by invoice id / patient / doctor / appointment date..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <div className="text-muted small mt-2">
            Showing <b>{filtered.length}</b> invoice(s)
          </div>
        </div>
      </div>

      {err && <div className="alert alert-danger py-2">{err}</div>}

      <div className="card cms-card">
        <div className="card-body">
          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted mb-0">No invoices found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Created</th>
                    <th>Patient</th>
                    <th>Appointment</th>
                    <th>Doctor</th>
                    <th className="text-end">Total</th>
                    <th className="text-end">Paid</th>
                    <th className="text-end">Remaining</th>
                    <th>Status</th>
                    {isStaff && <th className="text-end">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv) => {
                    const appt = appointmentMap.get(inv.appointmentId);
                    const total = inv.total ?? inv.amount;
                    return (
                      <tr key={inv.id}>
                        <td className="text-muted">{inv.id}</td>
                        <td>{inv.createdAt || "—"}</td>
                        <td>{patientName.get(inv.patientId) || `#${inv.patientId}`}</td>
                        <td className="text-muted">{appt ? `${appt.date} ${appt.time}` : `#${inv.appointmentId}`}</td>
                        <td>{doctorName.get(inv.doctorId) || `#${inv.doctorId}`}</td>
                        <td className="text-end">{money(total)}</td>
                        <td className="text-end">{money(inv.paidAmount)}</td>
                        <td className="text-end">{money(inv.balanceDue)}</td>
                        <td><span className={badge(inv.status)}>{inv.status}</span></td>

                        {isStaff && (
                          <td className="text-end">
                            <div className="d-inline-flex gap-2">
                              <button
                                className="btn btn-sm cms-btn"
                                disabled={["paid", "cancelled", "refunded"].includes(inv.status)}
                                onClick={() => openPay(inv)}
                              >
                                Pay
                              </button>

                              <button
                                className="btn btn-sm btn-outline-secondary"
                                disabled={["cancelled", "refunded"].includes(inv.status)}
                                onClick={() => doCancel(inv.id)}
                              >
                                Cancel
                              </button>

                              <button
                                className="btn btn-sm btn-outline-danger"
                                disabled={inv.status === "refunded"}
                                onClick={() => doRefund(inv.id)}
                              >
                                Refund
                              </button>
                            </div>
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
            This module covers only the <b>exam fee invoice</b>. Dental procedures are paid in the clinic.
          </div>
        </div>
      </div>

      {showPay && payInvoice && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ background: "rgba(0,0,0,.45)" }}
          onMouseDown={(e) => {
            if (e.target.classList.contains("modal")) closePay();
          }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content cms-card">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Record Payment (Invoice #{payInvoice.id})</h5>
                <button type="button" className="btn-close" onClick={closePay} />
              </div>

              <form onSubmit={submitPayment}>
                <div className="modal-body">
                  <div className="mb-2 text-muted small">
                    Balance due: <b>{money(payInvoice.balanceDue)}</b>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Amount</label>
                    <input
                      className="form-control cms-input"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      placeholder="e.g., 300"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Method</label>
                    <select
                      className="form-select cms-input"
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                    >
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Note (optional)</label>
                    <input
                      className="form-control cms-input"
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                      placeholder="Any note…"
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={closePay}>
                    Close
                  </button>
                  <button className="btn cms-btn" disabled={loading}>
                    {loading ? "Saving..." : "Save Payment"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
