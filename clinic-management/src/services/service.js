// src/services/service.js
import axios from "axios";

/**
 * Base Axios instance
 */
const api = axios.create({
  baseURL: "http://localhost:5000",
});

/**
 * LocalStorage key for auth session
 */
const STORAGE_KEY = "cms_user"; // clinic management system user

/* ============================================================================
   EQUIPMENTS API (Dental Equipments)
============================================================================ */
export const getEquipments = async (params = {}) => {
  const res = await api.get("/equipments", { params });
  return res.data;
};

export const addEquipment = async (equipment) => {
  const res = await api.post("/equipments", equipment);
  return res.data;
};

export const updateEquipment = async (id, equipment) => {
  const res = await api.put(`/equipments/${id}`, equipment);
  return res.data;
};

export const deleteEquipment = async (id) => {
  const res = await api.delete(`/equipments/${id}`);
  return res.data;
};

export const getEquipmentById = async (id) => {
  const res = await api.get(`/equipments/${id}`);
  return res.data;
};

/* ============================================================================
   PATIENTS API
============================================================================ */
export const getPatients = async (params = {}) => {
  const res = await api.get("/patients", { params });
  return res.data;
};

export const addPatient = async (patient) => {
  const res = await api.post("/patients", patient);
  return res.data;
};

export const updatePatient = async (id, patient) => {
  const res = await api.put(`/patients/${id}`, patient);
  return res.data;
};

export const deletePatient = async (id) => {
  const res = await api.delete(`/patients/${id}`);
  return res.data;
};

export const getPatientById = async (id) => {
  const res = await api.get(`/patients/${id}`);
  return res.data;
};

// Optional search (name/phone)
export const searchPatients = async (q) => {
  // try name
  const byName = await getPatients({ fullName_like: q });
  if (byName.length) return byName;

  // fallback phone
  return getPatients({ phone_like: q });
};


/* ============================================================================
   PATIENT REGISTER (Create patient + user account)
   - creates /patients record
   - creates /users record with role:"patient" + patientId
   - auto stores session in localStorage
============================================================================ */
export const registerPatientAccount = async ({
  fullName,
  phone,
  age,
  gender,
  address,
  email,
  username,
  password,
}) => {
  // unique username
  const byUsername = await api.get("/users", { params: { username } });
  if (byUsername.data?.length) throw new Error("Username already exists");

  // unique email
  const byEmail = await api.get("/users", { params: { email } });
  if (byEmail.data?.length) throw new Error("Email already exists");

  const createdAt = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  // 1) create patient
  const patientRes = await api.post("/patients", {
    fullName,
    phone,
    age: Number(age),
    gender,
    address,
    notes: "",
    createdAt,
  });

  const patient = patientRes.data;

  // 2) generate patientCode PT-0001
  const patientCode = `PT-${String(patient.id).padStart(4, "0")}`;
  await api.patch(`/patients/${patient.id}`, { patientCode });

  // 3) create user account (role patient)
  const userRes = await api.post("/users", {
    username,
    email,
    password,
    role: "patient",
    name: fullName,
    patientId: patient.id,
    isActive: true,
  });

  const user = userRes.data;

  // 4) auto login
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
};

/* ============================================================================
   APPOINTMENT REQUESTS
============================================================================ */
export const getAppointmentRequests = async (params = {}) => {
  const res = await api.get("/appointmentRequests", { params });
  return res.data;
};

export const addAppointmentRequest = async (request) => {
  const res = await api.post("/appointmentRequests", request);
  return res.data;
};

export const updateAppointmentRequest = async (id, request) => {
  const res = await api.put(`/appointmentRequests/${id}`, request);
  return res.data;
};

export const getAppointmentRequestsByPatient = async (patientId) => {
  return getAppointmentRequests({ patientId });
};

/* ============================================================================
   AUTO DOCTOR ASSIGNMENT (Dental Clinic rules)
============================================================================ */
const GROUP_DOC1 = [
  "Oral and Maxillofacial Surgery",
  "Periodontics",
  "Implant Dentistry",
  "Oral and Maxillofacial Radiology",
  "Oral Pathology",
];

const pickDoctorIdByCategory = (category) => {
  // doctor 1 handles GROUP_DOC1, otherwise doctor 2
  return GROUP_DOC1.includes(category) ? 1 : 2;
};

/* ============================================================================
   APPROVE / REJECT REQUEST (Receptionist/Admin)
   - Approve creates real appointment with exam fee 300
============================================================================ */
export const approveRequestToAppointment = async (requestId, staffUserId) => {
  // 1) get request
  const reqRes = await api.get(`/appointmentRequests/${requestId}`);
  const req = reqRes.data;

  if (!req) throw new Error("Request not found");
  if (req.status !== "pending") throw new Error("Request already processed");

  const doctorId = pickDoctorIdByCategory(req.serviceCategory);
  const createdAt = new Date().toISOString().slice(0, 10);

  // ✅ dynamic exam fee from settings
  const examFee = await getExamFee();

  // 2) create appointment
  const appointmentRes = await api.post("/appointments", {
    patientId: req.patientId,
    doctorId,
    date: req.preferredDate,
    time: req.preferredTime,
    status: "upcoming",
    notes: "",
    createdBy: staffUserId,
    createdAt,
    fee: examFee, // ✅ dynamic
    paymentStatus: "unpaid",
  });

  const appointment = appointmentRes.data;

  // 3) create invoice automatically (exam invoice)
const total = Number(examFee || 0);

const invoiceRes = await api.post("/invoices", {
  invoiceType: "exam",
  appointmentId: appointment.id,
  patientId: appointment.patientId,
  doctorId: appointment.doctorId,

  total,          // ✅ IMPORTANT
  amount: total,  // optional
  status: "unpaid",
  paidAmount: 0,
  balanceDue: total,

  createdBy: staffUserId,
  createdAt,
  note: "Exam fee invoice",
});


  const invoice = invoiceRes.data;

  // 4) update request (link appointment + invoice)
  const decidedAt = new Date().toISOString();
  await api.patch(`/appointmentRequests/${requestId}`, {
    status: "approved",
    assignedDoctorId: doctorId,
    appointmentId: appointment.id,
    invoiceId: invoice.id, // ✅ important
    decidedBy: staffUserId,
    decidedAt,
  });

  return { appointment, invoice };
};


export const rejectRequest = async (requestId, staffUserId, reason = "") => {
  const decidedAt = new Date().toISOString();
  await api.patch(`/appointmentRequests/${requestId}`, {
    status: "rejected",
    rejectionReason: reason,
    decidedBy: staffUserId,
    decidedAt,
  });
  return true;
};

/* ============================================================================
   APPOINTMENTS API
============================================================================ */
export const getAppointments = async (params = {}) => {
  const res = await api.get("/appointments", { params });
  return res.data;
};

export const addAppointment = async (appointment) => {
  const res = await api.post("/appointments", appointment);
  return res.data;
};

export const updateAppointment = async (id, appointment) => {
  const res = await api.put(`/appointments/${id}`, appointment);
  return res.data;
};

export const deleteAppointment = async (id) => {
  const res = await api.delete(`/appointments/${id}`);
  return res.data;
};

export const getAppointmentById = async (id) => {
  const res = await api.get(`/appointments/${id}`);
  return res.data;
};

export const getAppointmentsByStatus = async (status) => {
  return getAppointments({ status });
};

export const getAppointmentsByDoctor = async (doctorId) => {
  return getAppointments({ doctorId });
};

export const getAppointmentsByPatient = async (patientId) => {
  return getAppointments({ patientId });
};

/* ============================================================================
   DOCTORS API
============================================================================ */
export const getDoctors = async (params = {}) => {
  const res = await api.get("/doctors", { params });
  return res.data;
};

export const addDoctor = async (doctor) => {
  const res = await api.post("/doctors", doctor);
  return res.data;
};

export const updateDoctor = async (id, doctor) => {
  const res = await api.put(`/doctors/${id}`, doctor);
  return res.data;
};

export const deleteDoctor = async (id) => {
  const res = await api.delete(`/doctors/${id}`);
  return res.data;
};

export const getDoctorById = async (id) => {
  const res = await api.get(`/doctors/${id}`);
  return res.data;
};

/* ============================================================================
   AUTH (JSON Server compatible)
   - Uses /users collection
   - Stores session in localStorage
============================================================================ */
export const login = async ({ identifier, password }) => {
  // 1) try username
  let res = await api.get("/users", {
    params: { username: identifier, password },
  });
  let user = res.data?.[0] || null;

  // 2) if not found, try email
  if (!user) {
    res = await api.get("/users", { params: { email: identifier, password } });
    user = res.data?.[0] || null;
  }

  if (!user) throw new Error("Invalid username/email or password");
  if (user.isActive === false)
    throw new Error("Your account is disabled. Contact admin.");

  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
};

export const register = async (user) => {
  const res = await api.post("/users", user);
  return res.data;
};

export const logout = async () => {
  localStorage.removeItem(STORAGE_KEY);
  return true;
};

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
};

/* ============================================================================
   INVOICES + PAYMENTS
============================================================================ */
export const getInvoices = async (params = {}) => {
  const res = await api.get("/invoices", { params });
  return res.data;
};

export const addInvoice = async (invoice) => {
  const res = await api.post("/invoices", invoice);
  return res.data;
};

export const updateInvoice = async (id, invoice) => {
  const res = await api.put(`/invoices/${id}`, invoice);
  return res.data;
};

export const deleteInvoice = async (id) => {
  const res = await api.delete(`/invoices/${id}`);
  return res.data;
};

export const getInvoiceById = async (id) => {
  const res = await api.get(`/invoices/${id}`);
  return res.data;
};

export const getInvoicesByPatient = async (patientId) => {
  return getInvoices({ patientId });
};

export const getPayments = async (params = {}) => {
  const res = await api.get("/payments", { params });
  return res.data;
};

export const addPayment = async (payment) => {
  const res = await api.post("/payments", payment);
  return res.data;
};

export const getPaymentsByInvoice = async (invoiceId) => {
  return getPayments({ invoiceId });
};

export const recalcInvoicePaymentStatus = async (invoiceId) => {
  const invoice = await getInvoiceById(invoiceId);
  const payments = await getPaymentsByInvoice(invoiceId);

  const paidAmount = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const total = Number(invoice.total ?? invoice.amount ?? 0);

  let balanceDue = Math.max(total - paidAmount, 0);

  let status = invoice.status;
  if (status !== "cancelled" && status !== "refunded") {
    status = "unpaid";
    if (paidAmount > 0 && balanceDue > 0) status = "partial";
    if (total > 0 && balanceDue === 0) status = "paid";
  } else {
    balanceDue = 0;
  }

  return updateInvoice(invoiceId, {
    ...invoice,
    total,
    amount: total, // keep both consistent
    paidAmount,
    balanceDue,
    status,
    updatedAt: new Date().toISOString(),
  });
};


export const cancelInvoice = async (invoiceId) => {
  const invoice = await getInvoiceById(invoiceId);
  const updated = {
    ...invoice,
    status: "cancelled",
    cancelledAt: new Date().toISOString(),
  };
  return updateInvoice(invoiceId, updated);
};

export const refundInvoice = async (invoiceId, staffUserId) => {
  const invoice = await getInvoiceById(invoiceId);
  const paid = Number(invoice.paidAmount || 0);

  if (paid > 0) {
    await addPayment({
      invoiceId,
      amount: -paid,            // ✅ reverse payment
      method: "refund",
      paidAt: new Date().toISOString(),
      receivedBy: staffUserId,
      note: "Refund",
    });
  }

  await api.patch(`/invoices/${invoiceId}`, {
    status: "refunded",
    refundedAt: new Date().toISOString(),
  });

  return recalcInvoicePaymentStatus(invoiceId);
};


/* ============================================================================
   SETTINGS (Clinic Info + Exam Fee)
============================================================================ */
const SETTINGS_ID = 1;

export const getClinicSettings = async () => {
  const res = await api.get(`/settings/${SETTINGS_ID}`);
  return res.data;
};

export const updateClinicSettings = async (patch) => {
  const res = await api.patch(`/settings/${SETTINGS_ID}`, {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  return res.data;
};

export const getExamFee = async () => {
  try {
    const s = await getClinicSettings();
    const fee = Number(s?.examFee);
    return Number.isFinite(fee) ? fee : 300;
  } catch {
    return 300; // fallback if settings missing
  }
};


/* ============================================================================
   END OF FILE
============================================================================ */
