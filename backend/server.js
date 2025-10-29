const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const path = require("path");
const app = express();

// Enable CORS
app.use(cors({
  origin: '*' 
}));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// Middleware to parse JSON bodies
app.use(express.json());

// ✅ Import and use routes
const authRoutes = require('./routes/auth');
const passwordRoutes = require('./routes/password');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/students');
const facultyRoutes = require('./routes/faculty');
const submitFormRoute = require('./routes/submit_form');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/password', passwordRoutes);
app.use('/api', adminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/attendance/submit-proof', submitFormRoute);
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));
// Test route
app.get("/", (req, res) => {
  res.send("College ERP Backend is running 🚀");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});