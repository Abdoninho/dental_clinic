import { useEffect, useMemo, useState } from "react";
import {
  getEquipments,
  addEquipment,
  updateEquipment,
  deleteEquipment,
} from "../services/service";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  stock: "",
  description: "",
};

export default function Equipments() {
  const user = JSON.parse(localStorage.getItem("cms_user") || "null");
  const isAdmin = user?.role === "admin";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  // UI filters
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState("add"); // add | edit
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = async (aliveRef) => {
    setLoading(true);
    setError("");
    try {
      const data = await getEquipments();
      if (aliveRef && !aliveRef.current) return;

      // newest first
      setItems([...data].sort((a, b) => (b.id || 0) - (a.id || 0)));
    } catch (e) {
      setError(e?.message || "Failed to load equipments");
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
  }, []);

  const categories = useMemo(() => {
    const set = new Set();
    items.forEach((x) => x.category && set.add(x.category));
    return ["all", ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();

    return items.filter((x) => {
      const okCategory = category === "all" ? true : x.category === category;
      const okQuery = !query
        ? true
        : String(x.name || "").toLowerCase().includes(query) ||
          String(x.category || "").toLowerCase().includes(query) ||
          String(x.description || "").toLowerCase().includes(query);

      return okCategory && okQuery;
    });
  }, [items, q, category]);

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

  const openEdit = (item) => {
    setMode("edit");
    setEditId(item.id);
    setForm({
      name: item.name || "",
      category: item.category || "",
      price: item.price ?? "",
      stock: item.stock ?? "",
      description: item.description || "",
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
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock || 0),
      description: form.description.trim(),
      updatedAt: new Date().toISOString(),
    };

    if (!payload.name) return setError("Name is required");
    if (!payload.category) return setError("Category is required");
    if (Number.isNaN(payload.price)) return setError("Price must be a number");

    try {
      setLoading(true);

      if (mode === "add") {
        await addEquipment({
          ...payload,
          createdAt: new Date().toISOString(),
        });
      } else {
        await updateEquipment(editId, payload);
      }

      closeModal();

      const aliveRef = { current: true };
      await load(aliveRef);
    } catch (e2) {
      setError(e2?.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id) => {
    const ok = confirm("Delete this equipment?");
    if (!ok) return;

    setError("");
    setBusyId(id);

    try {
      await deleteEquipment(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      setError(e?.message || "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div>
          <h2 className="fw-bold m-0">Dental Equipments</h2>
          <div className="text-muted small">
            {isAdmin
              ? "Admin: add / edit / delete equipments. Others: view only."
              : "View-only: see equipments and prices."}
          </div>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => {
              const aliveRef = { current: true };
              load(aliveRef);
            }}
          >
            Refresh
          </button>

          {isAdmin && (
            <button className="btn btn-sm cms-btn" onClick={openAdd}>
              + Add Equipment
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card cms-card mb-3">
        <div className="card-body">
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-6">
              <input
                className="form-control cms-input"
                placeholder="Search by name, category, description..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select cms-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All Categories" : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-2 text-md-end">
              <span className="text-muted small">
                {filtered.length} item{filtered.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {/* Cards */}
      <div className="row g-3">
        {loading ? (
          <div className="col-12">
            <div className="text-muted">Loading...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-12">
            <div className="text-muted">No equipments found.</div>
          </div>
        ) : (
          filtered.map((x) => (
            <div key={x.id} className="col-12 col-md-6 col-lg-4">
              <div className="card cms-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between gap-2">
                    <div>
                      <h6 className="fw-bold mb-1">{x.name}</h6>
                      <div className="text-muted small">{x.category || "—"}</div>
                    </div>

                    <span className="badge text-bg-light border">
                      #{x.id}
                    </span>
                  </div>

                  {x.description ? (
                    <p className="text-muted small mt-2 mb-2">{x.description}</p>
                  ) : (
                    <p className="text-muted small mt-2 mb-2">—</p>
                  )}

                  <div className="d-flex justify-content-between align-items-center mt-2">
                    <div>
                      <div className="fw-semibold">{Number(x.price || 0).toLocaleString()} EGP</div>
                      <div className="text-muted small">
                        Stock: {Number(x.stock || 0)}
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() => openEdit(x)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => remove(x.id)}
                          disabled={busyId === x.id}
                        >
                          {busyId === x.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal (simple, no JS needed) */}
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
                  {mode === "add" ? "Add Equipment" : "Edit Equipment"}
                </h5>
                <button type="button" className="btn-close" onClick={closeModal} />
              </div>

              <form onSubmit={save}>
                <div className="modal-body">
                  {error && <div className="alert alert-danger py-2">{error}</div>}

                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input
                      className="form-control cms-input"
                      name="name"
                      value={form.name}
                      onChange={onChange}
                      required
                      placeholder="e.g., Implant Fixture"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Category</label>
                    <input
                      className="form-control cms-input"
                      name="category"
                      value={form.category}
                      onChange={onChange}
                      required
                      placeholder="e.g., Implant Dentistry"
                    />
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label">Price (EGP)</label>
                      <input
                        type="number"
                        className="form-control cms-input"
                        name="price"
                        value={form.price}
                        onChange={onChange}
                        required
                        min="0"
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">Stock</label>
                      <input
                        type="number"
                        className="form-control cms-input"
                        name="stock"
                        value={form.stock}
                        onChange={onChange}
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="form-label">Description (optional)</label>
                    <input
                      className="form-control cms-input"
                      name="description"
                      value={form.description}
                      onChange={onChange}
                      placeholder="Short notes..."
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
