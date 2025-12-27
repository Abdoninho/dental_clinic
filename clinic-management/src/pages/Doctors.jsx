import { useEffect, useMemo, useState, useCallback } from "react";
import { getDoctors, addDoctor, updateDoctor, deleteDoctor } from "../services/service";

const emptyForm = {
  fullName: "",
  specialty: "",
  phone: "",
  isActive: true,
};

export default function Doctors() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");

  const [loadingList, setLoadingList] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [pageError, setPageError] = useState("");

  // modal
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add"); // add | edit
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadDoctors = useCallback(async () => {
    setLoadingList(true);
    setPageError("");

    let cancelled = false;

    try {
      const data = await getDoctors();

      // If component unmounted, ignore
      if (cancelled) return;

      setItems([...data].sort((a, b) => (b.id || 0) - (a.id || 0)));
    } catch (e) {
      setPageError(e?.message || "Failed to load doctors");
    } finally {
      if (!cancelled) setLoadingList(false);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      setLoadingList(true);
      setPageError("");

      try {
        const data = await getDoctors();
        if (!isMounted) return;

        setItems([...data].sort((a, b) => (b.id || 0) - (a.id || 0)));
      } catch (e) {
        if (!isMounted) return;
        setPageError(e?.message || "Failed to load doctors");
      } finally {
        
        // eslint-disable-next-line no-unsafe-finally
        if (!isMounted) return;
        setLoadingList(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return items;

    return items.filter((d) => {
      const a = String(d.fullName || "").toLowerCase();
      const b = String(d.specialty || "").toLowerCase();
      const c = String(d.phone || "").toLowerCase();
      return a.includes(query) || b.includes(query) || c.includes(query);
    });
  }, [items, q]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };

  const openAdd = () => {
    setMode("add");
    setEditId(null);
    setForm(emptyForm);
    setModalError("");
    setShowModal(true);
  };

  const openEdit = (d) => {
    setMode("edit");
    setEditId(d.id);
    setForm({
      fullName: d.fullName || "",
      specialty: d.specialty || "",
      phone: d.phone || "",
      isActive: d.isActive !== false,
    });
    setModalError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalError("");
  };

  const validate = () => {
    const fullName = form.fullName.trim();
    const specialty = form.specialty.trim();
    const phone = form.phone.trim();

    if (!fullName) return "Doctor name is required";
    if (!specialty) return "Specialty is required";
    if (!phone) return "Phone is required";

    return "";
  };

  const save = async (e) => {
    e.preventDefault();
    setModalError("");

    const v = validate();
    if (v) return setModalError(v);

    const payload = {
      fullName: form.fullName.trim(),
      specialty: form.specialty.trim(),
      phone: form.phone.trim(),
      isActive: Boolean(form.isActive),
      updatedAt: new Date().toISOString(),
    };

    try {
      setSaving(true);

      if (mode === "add") {
        await addDoctor({
          ...payload,
          createdAt: new Date().toISOString(),
        });
      } else {
        const old = items.find((x) => x.id === editId);
        if (!old) throw new Error("Doctor not found");
        await updateDoctor(editId, { ...old, ...payload });
      }

      closeModal();
      await loadDoctors();
    } catch (e2) {
      setModalError(e2?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    const ok = confirm("Delete this doctor?");
    if (!ok) return;

    setPageError("");
    setBusyId(id);

    try {
      await deleteDoctor(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      setPageError(e?.message || "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  // safety (route is already protected)
  if (!isAdmin) {
    return (
      <div className="container py-4">
        <h2 className="fw-bold">Doctors</h2>
        <p className="text-muted">Access denied.</p>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div>
          <h2 className="fw-bold m-0">Doctors</h2>
          <div className="text-muted small">Admin: manage doctors list.</div>
        </div>

        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-secondary" onClick={loadDoctors}>
            Refresh
          </button>

          <button className="btn btn-sm cms-btn" onClick={openAdd}>
            + Add Doctor
          </button>
        </div>
      </div>

      <div className="card cms-card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-8">
              <input
                className="form-control cms-input"
                placeholder="Search by name / specialty / phone..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="col-12 col-md-4 text-md-end">
              <span className="text-muted small">
                {filtered.length} doctor{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </div>

      {pageError && <div className="alert alert-danger py-2">{pageError}</div>}

      <div className="card cms-card">
        <div className="card-body">
          {loadingList ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-muted mb-0">No doctors found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Doctor</th>
                    <th>Specialty</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.id}>
                      <td className="text-muted">{d.id}</td>
                      <td className="fw-semibold">{d.fullName}</td>
                      <td className="text-muted">{d.specialty}</td>
                      <td>{d.phone}</td>
                      <td>
                        <span className={`badge ${d.isActive ? "text-bg-success" : "text-bg-secondary"}`}>
                          {d.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-2">
                          <button className="btn btn-outline-secondary btn-sm" onClick={() => openEdit(d)}>
                            Edit
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            disabled={busyId === d.id}
                            onClick={() => remove(d.id)}
                          >
                            {busyId === d.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="small text-muted mt-2">
            Tip: Keep your <b>doctorId</b> mapping consistent with your static doctor users (doc1 → 1, doc2 → 2).
          </div>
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
                <h5 className="modal-title fw-bold">{mode === "add" ? "Add Doctor" : "Edit Doctor"}</h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <form onSubmit={save}>
                <div className="modal-body">
                  {modalError && <div className="alert alert-danger py-2">{modalError}</div>}

                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      className="form-control cms-input"
                      name="fullName"
                      value={form.fullName}
                      onChange={onChange}
                      required
                      placeholder="e.g., Dr. Kareem"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Specialty</label>
                    <input
                      className="form-control cms-input"
                      name="specialty"
                      value={form.specialty}
                      onChange={onChange}
                      required
                      placeholder="e.g., Orthodontics / Aligners..."
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Phone</label>
                    <input
                      className="form-control cms-input"
                      name="phone"
                      value={form.phone}
                      onChange={onChange}
                      required
                      placeholder="01xxxxxxxxx"
                    />
                  </div>

                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="isActive"
                      name="isActive"
                      checked={form.isActive}
                      onChange={onChange}
                    />
                    <label className="form-check-label" htmlFor="isActive">
                      Active doctor
                    </label>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={closeModal}>
                    Cancel
                  </button>
                  <button className="btn cms-btn" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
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
