# Clinic Management System

A full-stack React CRUD application for managing clinic operations including patients, doctors, appointments, and medical records. Built with React + Vite and powered by JSON Server for backend API simulation.

## 📋 Project Overview

This Clinic Management System is a professional React application that demonstrates modern web development practices including component-based architecture, state management, API integration, form validation, and routing. The system allows clinic administrators to efficiently manage patient records, doctor schedules, appointments, and medical history.

## ✨ Features

### Core Features



- **Dashboard Analytics**: Overview of clinic statistics and key metrics
- **Authentication**: Secure login system with protected routes
- **Medicine_categorization**: sorting and filtering of medicines
- **Medicine Inventory Management**: Add, update, and delete medicine records
- **payment methods**: multiple payment methods for patient convenience
- **Discounts and Offers**: Apply discounts and special offers on medicines
- **Payment Status Tracking**: Monitor payment statuses for transactions
- **Refund / Cancellation Rules**: Manage refund and cancellation policies


### Creative Features (Implemented)
- ✅ **Dark / Light Mode**: Toggle between themes for better user experience
- ✅ **Search & Filter**: Advanced search and filtering across all resources
- ✅ **Pagination**: Efficient data display with pagination controls
- ✅ **Charts**: Visual analytics using Recharts for appointments and patient statistics


## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hooks** - useState, useEffect, useContext, useReducer, custom hooks

### Backend (Mock API)
- **JSON Server** - REST API simulation


### Styling
- **CSS3** - Custom styling with CSS modules
- **Flexbox & Grid** - Modern layout techniques

### Additional Libraries
- **Recharts** - Data visualization
- **React Icons** - Icon library
- **date-fns** - Date manipulation

## 📁 Project Structure

```
clinic-management/
├─ db.json
├─ package.json
├─ vite.config.js
└─ src/
   ├─ components/
   │  ├─ Dashboard.jsx
   │  ├─ Login.jsx
   │  ├─ Navbar.jsx
   │  ├─ NotFound.jsx
   │  ├─ Patient.jsx
   │  ├─ Patients.jsx
   │  ├─ Doctor.jsx
   │  ├─ Doctors.jsx
   │  ├─ Appointment.jsx
   │  ├─ Appointments.jsx
   │  ├─ Profile.jsx
   │  ├─ ProtectedRoute.jsx
   │  ├─ Setting.jsx
   │  └─ ExportCSVButton.jsx
   ├─ pages/
   │  └─ Home.jsx
   ├─ services/
   │  └─ service.js
   ├─ App.jsx
   ├─ main.jsx
   └─ index.css

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd clinic-management-system
```

2. **Install dependencies**
```bash
npm install
```

3. **Install JSON Server globally**
```bash
npm install -g json-server
```

### Running the Application

1. **Start JSON Server (Backend)**
```bash
json-server --watch db.json --port 3001
```

2. **Start React Development Server (Frontend)**
```bash
npm run dev
```

3. **Open in browser**
```
http://localhost:5173
```

## 🔌 API Endpoints

Base URL: `http://localhost:3001`

### Patients
- `GET /patients` - Get all patients
- `GET /patients/:id` - Get single patient
- `POST /patients` - Create new patient
- `PUT /patients/:id` - Update patient
- `DELETE /patients/:id` - Delete patient
- `GET /patients?q=searchTerm` - Search patients

### Doctors
- `GET /doctors` - Get all doctors
- `GET /doctors/:id` - Get single doctor
- `POST /doctors` - Create new doctor
- `PUT /doctors/:id` - Update doctor
- `DELETE /doctors/:id` - Delete doctor

### Appointments
- `GET /appointments` - Get all appointments
- `GET /appointments/:id` - Get single appointment
- `POST /appointments` - Create new appointment
- `PUT /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Delete appointment
- `GET /appointments?patientId=id` - Get patient appointments
- `GET /appointments?doctorId=id` - Get doctor appointments

### Medical Records
- `GET /medicalRecords` - Get all medical records
- `GET /medicalRecords/:id` - Get single record
- `POST /medicalRecords` - Create new record
- `PUT /medicalRecords/:id` - Update record
- `DELETE /medicalRecords/:id` - Delete record

### Users (Authentication)
- `GET /users` - Get all users
- `POST /users` - Register new user
- `GET /users?email=email&password=password` - Login validation

## 📊 Database Schema (db.json)

```json
{
  "patients": [
    {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@email.com",
      "phone": "123-456-7890",
      "dateOfBirth": "1990-05-15",
      "gender": "Male",
      "address": "123 Main St, City, State",
      "bloodType": "O+",
      "allergies": ["Penicillin"],
      "emergencyContact": {
        "name": "Jane Doe",
        "phone": "123-456-7891",
        "relationship": "Spouse"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "doctors": [
    {
      "id": 1,
      "firstName": "Sarah",
      "lastName": "Smith",
      "email": "dr.smith@clinic.com",
      "phone": "555-100-1000",
      "specialization": "Cardiology",
      "licenseNumber": "MD123456",
      "education": "MD, Harvard Medical School",
      "experience": 10,
      "availability": ["Monday", "Wednesday", "Friday"],
      "consultationFee": 150,
      "rating": 4.8
    }
  ],
  "appointments": [
    {
      "id": 1,
      "patientId": 1,
      "doctorId": 1,
      "date": "2024-03-20",
      "time": "10:00 AM",
      "type": "Consultation",
      "status": "Scheduled",
      "reason": "Regular checkup",
      "notes": "",
      "createdAt": "2024-03-10T08:00:00Z"
    }
  ],
  "medicalRecords": [
    {
      "id": 1,
      "patientId": 1,
      "doctorId": 1,
      "appointmentId": 1,
      "date": "2024-03-20",
      "diagnosis": "Hypertension",
      "symptoms": ["High blood pressure", "Headache"],
      "prescription": [
        {
          "medication": "Lisinopril",
          "dosage": "10mg",
          "frequency": "Once daily",
          "duration": "30 days"
        }
      ],
      "labTests": ["Blood pressure", "Cholesterol"],
      "notes": "Patient advised to monitor BP daily"
    }
  ],
  "users": [
    {
      "id": 1,
      "email": "admin@clinic.com",
      "password": "admin123",
      "firstName": "Admin",
      "lastName": "User",
      "role": "admin",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## 🎨 Component Details

### Core Components

#### Dashboard.jsx
Main dashboard displaying:
- Total patients, doctors, and appointments
- Recent appointments list
- Charts for monthly appointments
- Quick action buttons

#### Login.jsx
- Email and password authentication
- Form validation
- Error handling
- Redirect after successful login

#### Navbar.jsx
- Navigation links to all pages
- User profile dropdown
- Theme toggle (dark/light mode)
- Logout functionality
- Responsive mobile menu

#### Patients.jsx
- Patient list with search and filter
- Pagination controls
- Add new patient button
- Edit and delete actions
- Export to CSV functionality

#### Patient.jsx
- Single patient detail view
- Patient information display
- Edit patient form
- Medical history
- Upcoming appointments

#### Doctors.jsx
- Doctor list with specialization filter
- Rating display
- Availability status
- Add/Edit/Delete operations

#### Appointments.jsx
- Appointment calendar view
- Filter by status (Scheduled, Completed, Cancelled)
- Search by patient or doctor name
- Appointment creation form with validation

#### ProtectedRoute.jsx
- Higher-order component for route protection
- Redirects unauthenticated users to login
- Role-based access control

#### Settings.jsx
- User profile settings
- Password change
- Notification preferences
- Theme selection
- Language preferences

### Service Layer

#### service.js
```javascript
// Centralized API configuration and methods
import axios from 'axios';

const API_URL = 'http://localhost:3001';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// API methods for each resource
export const patientService = {
  getAll: () => api.get('/patients'),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  search: (term) => api.get(`/patients?q=${term}`)
};

// Similar methods for doctors, appointments, medicalRecords
```

## 🔐 Authentication Flow

1. User enters credentials in Login component
2. Credentials validated against users endpoint in JSON Server
3. On success, user data stored in localStorage and AuthContext
4. Protected routes check authentication status via ProtectedRoute component
5. Unauthenticated users redirected to login page

## 🎯 Key Features Implementation

### Dark/Light Mode
- ThemeContext provides theme state globally
- Toggle button in Navbar
- CSS variables for theme colors
- Persistent theme preference in localStorage

### Search & Filter
- Debounced search input to reduce API calls
- Filter by multiple criteria (status, specialization, date range)
- Real-time filtering on client side

### Pagination
- Custom usePagination hook
- Configurable items per page
- Previous/Next and page number navigation
- Total results display

### Charts
- Recharts library for data visualization
- Line chart for appointment trends
- Bar chart for patient demographics
- Pie chart for appointment status distribution

### Role-based Access
- Admin: Full CRUD access to all resources
- Receptionist: Limited to viewing and scheduling
- Role checked in ProtectedRoute component

### Export to CSV
- Custom utility function to convert JSON to CSV
- Download functionality using Blob and URL.createObjectURL
- Exports patient lists and appointment schedules

## 🧪 Testing

Run tests using:
```bash
npm test
```

## 📦 Building for Production

```bash
npm run build
```

The build output will be in the `dist` folder.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is created for educational purposes as part of a React final project.

## 👨‍💻 Author

[Your Name]

## 🙏 Acknowledgments

- React documentation
- JSON Server for rapid API prototyping
- Recharts for beautiful charts
- React Router for seamless navigation

## 📸 Screenshots

### Dashboard
![Dashboard Screenshot](./screenshots/dashboard.png)

### Patient Management
![Patients Screenshot](./screenshots/patients.png)

### Appointment Scheduling
![Appointments Screenshot](./screenshots/appointments.png)

### Dark Mode
![Dark Mode Screenshot](./screenshots/dark-mode.png)

---

**Note**: This is a frontend application using JSON Server as a mock backend. For production use, replace JSON Server with a proper backend API (Node.js, Django, etc.) with database integration and enhanced security features.
