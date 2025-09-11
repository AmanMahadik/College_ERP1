const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  attendance: { type: Number, default: 0 },
  mentor: { type: String, default: null },
  mentoringStatus: { type: String, enum: ['pending', 'completed'], default: 'pending' }
});

module.exports = mongoose.model("Student", studentSchema);
