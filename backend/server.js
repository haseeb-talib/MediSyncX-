// const express = require('express');
// const cors = require('cors');
// const bodyParser = require('body-parser');
// require('dotenv').config();

// // Import Firebase config (this will handle initialization)
// const { admin } = require('./config/firebase');

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Middleware
// app.use(cors());
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));

// // Import routers
// const accountsRouter = require('./routes/accounts');
// const appointmentsRouter = require('./routes/appointments');
// const bloodbankRouter = require('./routes/bloodbank');
// const patientsRouter = require('./routes/patients');
// const staffRouter = require('./routes/staff');
// const settingsRouter = require('./routes/settings');
// const doctorAppointmentsRouter = require('./routes/doctorAppointments');
// const labTestsRouter = require('./routes/labTests');
// const authRouter = require('./routes/auth');  
// const dashboardRouter = require('./routes/dashboard');
// const doctorDashboardRouter = require('./routes/doctorDashboard');
// const receptionistDashboardRouter = require('./routes/receptionistDashboard');
// const technicianDashboardRouter = require('./routes/technicianDashboard');

// // Default route
// app.get('/', (req, res) => {
//   res.json({ 
//     message: '🚀 MediSyncX Backend API is running',
//     timestamp: new Date().toISOString(),
//     firebaseStatus: admin.apps.length > 0 ? 'Connected' : 'Not Connected'
//   });
// });

// // Health check route
// app.get('/health', (req, res) => {
//   res.json({
//     success: true,
//     message: 'Server is healthy',
//     timestamp: new Date().toISOString(),
//     firebase: admin.apps.length > 0
//   });
// });

// // Mount API routers
// app.use('/api/accounts', accountsRouter);
// app.use('/api/appointments', appointmentsRouter);
// app.use('/api/bloodbank', bloodbankRouter);
// app.use('/api/patients', patientsRouter);
// app.use('/api/staff', staffRouter);
// app.use('/api/settings', settingsRouter);
// app.use('/api/doctor-appointments', doctorAppointmentsRouter);
// app.use('/api/lab-tests', labTestsRouter);
// app.use('/api/auth', authRouter);  
// app.use('/api/dashboard', dashboardRouter);
// app.use('/api/doctor-dashboard', doctorDashboardRouter);
// app.use('/api/receptionist-dashboard', receptionistDashboardRouter);
// app.use('/api/technician-dashboard', technicianDashboardRouter);

// // 404 handler (for unmatched routes)
// app.use('*', (req, res) => {
//   res.status(404).json({
//     success: false,
//     message: 'Route not found',
//     path: req.originalUrl
//   });
// });

// // Error handling middleware (must have 4 args)
// app.use((err, req, res, next) => {
//   console.error('❌ Error:', err.stack);
//   res.status(500).json({
//     success: false,
//     message: 'Something went wrong!',
//     error: process.env.NODE_ENV === 'development' ? err.message : undefined
//   });
// });

// // Start server
// app.listen(PORT, () => {
//   console.log(`✅ Server running on port ${PORT}`);
//   console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
//   console.log(`🔗 Health check: http://localhost:${PORT}/health`);
//   console.log(`🔥 Firebase Admin: ${admin.apps.length > 0 ? 'Initialized' : 'Not initialized'}`);
// });

// module.exports = app;

// server.js
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
require("dotenv").config();
const admin = require("firebase-admin");

// ✅ Firebase Admin Initialization
try {
  admin.initializeApp({
    credential: admin.credential.cert({
      "type": "service_account",
      "project_id": "medisyncx25",
      "private_key_id": "YOUR_REAL_PRIVATE_KEY_ID",
      "private_key": "-----BEGIN PRIVATE KEY-----\nYOUR_REAL_PRIVATE_KEY\n-----END PRIVATE KEY-----\n",
      "client_email": "firebase-adminsdk-xxxxx@medisyncx25.iam.gserviceaccount.com",
      "client_id": "YOUR_REAL_CLIENT_ID",
      "auth_uri": "https://accounts.google.com/o/oauth2/auth",
      "token_uri": "https://oauth2.googleapis.com/token",
      "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
      "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40medisyncx25.iam.gserviceaccount.com"
    })
  });
  console.log("🔥 Firebase Admin initialized successfully");
} catch (err) {
  console.error("❌ Firebase Admin initialization error:", err.message);
}

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ Example Routes (all merged here instead of separate files)
app.get("/", (req, res) => {
  res.json({
    message: "🚀 MediSyncX Backend API is running",
    timestamp: new Date().toISOString(),
    firebaseStatus: admin.apps.length > 0 ? "Connected" : "Not Connected"
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
    firebase: admin.apps.length > 0
  });
});

// Example Accounts API
app.get("/api/accounts", (req, res) => {
  res.json({ success: true, message: "Accounts API working ✅" });
});

// Example Patients API
app.get("/api/patients", (req, res) => {
  res.json({ success: true, message: "Patients API working ✅" });
});

// Example Staff API
app.get("/api/staff", (req, res) => {
  res.json({ success: true, message: "Staff API working ✅" });
});

// Example Auth API
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  res.json({ success: true, message: `Login request for ${email}` });
});

// Example Dashboard API
app.get("/api/dashboard", (req, res) => {
  res.json({ success: true, message: "Dashboard API working ✅" });
});

// 404 Handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined
  });
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🔥 Firebase Admin: ${admin.apps.length > 0 ? "Initialized" : "Not initialized"}`);
});

module.exports = app;
