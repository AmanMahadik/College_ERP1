const mongoose = require("mongoose");

const attendanceProofSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  reason: { type: String, required: true },
  description: { type: String },
  proofPath: { type: String, required: true }, // Path to uploaded file
  submittedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("AttendanceProof", attendanceProofSchema);
