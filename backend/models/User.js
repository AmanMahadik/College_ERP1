const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "professor","admin"], required: true },
  studentId: { type: String },
  department: { type: String },
  assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  mentor: {type:mongoose.Schema.Types.ObjectId,ref:"User",default:null},
  attendance: {type:Number, default:0},
  resetPasswordOTP: { type: String },
  resetPasswordExpires: { type: Date },
  attendanceProofs: [{ type: mongoose.Schema.Types.ObjectId, ref: "AttendanceProof" }]
  
});

module.exports = mongoose.model("User", userSchema);
