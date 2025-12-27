/* eslint-disable no-unsafe-finally */
import { useEffect, useMemo, useState } from "react";
import {
  getPatients,
  addPatient,
  updatePatient,
  deletePatient,
  searchPatients,
} from "../services/service";
import Pagination from "../components/Pagination";

const emptyForm = {
  fullName: "",
  phone: "",
  age: "",
  gender: "M",
  address: "",
  notes: "",
};

export default function Patients() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");

  const canManage = user?.role === "admin" || user?.role === "receptionist";
  const isDoctor = user?.role === "doctor";
  const isPatient = user?.role === "patient";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  // filters
  const [q, setQ] = useState("");

  // pagination
  const [page, setPage] = useState(1);
  const pageSize = 5; // change to 10 if you want

  // modal
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add"); // add | edit
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = async (aliveRef, query = "") => {
    setLoading(true);
    setError("");
    try {
      let data;
      if (query.trim()) data = await searchPatients(query.trim());
      else data = await getPatients();

      if (aliveRef && !aliveRef.current) return;

      // If logged user is patient -> show only his patient record (optional behavior)
      if (isPatient && user?.patientId) {
        data = data.filter((p) => String(p.id) === String(user.patientId));
      }

      const sorted = [...(data || [])].sort((a, b) =>
        String(b.id).localeCompare(String(a.id))
      );
      setItems(sorted);
    } catch (e) {
      setError(e?.message || "Failed to load patients");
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

  const filtered = useMemo(() => items, [items]);

  // reset to page 1 when data/search changes
  useEffect(() => {
    setPage(1);
  }, [q, items.length]);

  // slice current page
  const totalItems = filtered.length;
  const start = (page - 1) * pageSize;
  const pagedItems = filtered.slice(start, start + pageSize);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const openAdd = () => {
    setMode("add");
    setEditId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setMode("edit");
    setEditId(p.id);
    setForm({
      fullName: p.fullName || "",
      phone: p.phone || "",
      age: p.age ?? "",
      gender: p.gender || "M",
      address: p.address || "",
      notes: p.notes || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setError("");
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      age: Number(form.age),
      gender: form.gender,
      address: form.address.trim(),
      notes: form.notes.trim(),
    };

    if (!payload.fullName) return setError("Full name is required");
    if (!payload.phone) return setError("Phone is required");
    if (Number.isNaN(payload.age)) return setError("Age must be a number");

    try {
      setLoading(true);
      if (mode === "add") {
        const createdAt = new Date().toISOString().slice(0, 10);
        const created = await addPatient({ ...payload, createdAt });

        // set patient code like PT-0001
        const patientCode = `PT-${String(created.id).padStart(4, "0")}`;
        await updatePatient(created.id, { ...created, patientCode });
      } else {
        // keep other existing fields like patientCode/createdAt
        const old = items.find((x) => String(x.id) === String(editId));
        await updatePatient(editId, { ...old, ...payload });
      }

      closeModal();
      const aliveRef = { current: true };
      await load(aliveRef, q);
    } catch (e2) {
      setError(e2?.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    const ok = confirm("Delete this patient?");
    if (!ok) return;

    setError("");
    setBusyId(id);

    try {
      await deletePatient(id);
      setItems((prev) => prev.filter((x) => String(x.id) !== String(id)));
    } catch (e) {
      setError(e?.message || "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div>
          <h2 className="fw-bold m-0">Patients</h2>
          <div className="text-muted small">
            {canManage
              ? "Admin/Receptionist: manage patients."
              : isDoctor
              ? "Doctor: view patients."
              : isPatient
              ? "Patient: view your profile."
              : "View-only"}
          </div>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => {
              const aliveRef = { current: true };
              load(aliveRef, q);
            }}
          >
            Refresh
          </button>

          {canManage && (
            <button className="btn btn-sm cms-btn" onClick={openAdd}>
              + Add Patient
            </button>
          )}
        </div>
      </div>

      <div className="card cms-card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-8">
              <input
                className="form-control cms-input"
                placeholder="Search by patient name..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const aliveRef = { current: true };
                    load(aliveRef, q);
                  }
                }}
              />
            </div>
            <div className="col-12 col-md-4 text-md-end">
              <button
                className="btn btn-outline-secondary"
                onClick={() => {
                  const aliveRef = { current: true };
                  load(aliveRef, q);
                }}
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="card cms-card">
        <div className="card-body">
          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted mb-0">No patients found.</p>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Phone</th>
                      <th>Age</th>
                      <th>Gender</th>
                      <th>Code</th>
                      {canManage && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {pagedItems.map((p) => (
                      <tr key={p.id}>
                        <td className="text-muted">{p.id}</td>
                        <td>
                          <div className="fw-semibold">{p.fullName}</div>
                          <div className="text-muted small">{p.address || "—"}</div>
                        </td>
                        <td>{p.phone}</td>
                        <td>{p.age}</td>
                        <td>{p.gender}</td>
                        <td className="text-muted">{p.patientCode || "—"}</td>

                        {canManage && (
                          <td className="d-flex gap-2">
                            <button
                              className="btn btn-outline-secondary btn-sm"
                              onClick={() => openEdit(p)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => remove(p.id)}
                              disabled={busyId === p.id}
                            >
                              {busyId === p.id ? "Deleting..." : "Delete"}
                            </button>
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
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ background: "rgba(0,0,0,.45)" }}
          onMouseDown={(e) => {
            if (e.target.classList.contains("modal")) closeModal();
          }}
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content cms-card">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {mode === "add" ? "Add Patient" : "Edit Patient"}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <form onSubmit={save}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger py-2">{error}</div>}

                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      className="form-control cms-input"
                      name="fullName"
                      value={form.fullName}
                      onChange={onChange}
                      required
                    />
                  </div>

                  <div className="row g-2">
                    <div className="col-7">
                      <label className="form-label">Phone</label>
                      <input
                        className="form-control cms-input"
                        name="phone"
                        value={form.phone}
                        onChange={onChange}
                        required
                      />
                    </div>
                    <div className="col-3">
                      <label className="form-label">Age</label>
                      <input
                        type="number"
                        className="form-control cms-input"
                        name="age"
                        value={form.age}
                        onChange={onChange}
                        required
                        min="0"
                      />
                    </div>
                    <div className="col-2">
                      <label className="form-label">G</label>
                      <select
                        className="form-select cms-input"
                        name="gender"
                        value={form.gender}
                        onChange={onChange}
                      >
                        <option value="M">M</option>
                        <option value="F">F</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="form-label">Address</label>
                    <input
                      className="form-control cms-input"
                      name="address"
                      value={form.address}
                      onChange={onChange}
                    />
                  </div>

                  <div className="mt-3">
                    <label className="form-label">Notes</label>
                    <input
                      className="form-control cms-input"
                      name="notes"
                      value={form.notes}
                      onChange={onChange}
                      placeholder="optional..."
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button className="btn cms-btn" disabled={loading}>
                    {loading ? "Saving..." : "Save"}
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
